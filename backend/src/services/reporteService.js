// HU-14: reporte de ventas por rango de fechas. HU-15: dashboard del Gerente Comercial.
import * as reporteRepository from '../repositories/reporteRepository.js';
import { ErrorDeNegocio } from '../utils/validaciones.js';

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

function fechaValida(texto) {
  if (!FECHA_ISO.test(texto)) return false;
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

// Hoy en Guatemala como YYYY-MM-DD
function hoyGuatemala() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(new Date());
}

// Sin fechas, el reporte es del mes actual (del día 1 a hoy)
export function periodo({ desde, hasta } = {}) {
  const hoy = hoyGuatemala();
  const inicio = desde ? String(desde) : `${hoy.slice(0, 8)}01`;
  const fin = hasta ? String(hasta) : hoy;
  if (!fechaValida(inicio) || !fechaValida(fin)) {
    throw new ErrorDeNegocio(400, 'Escribe las fechas completas (día, mes y año).');
  }
  if (inicio > fin) {
    throw new ErrorDeNegocio(400, 'La fecha "desde" tiene que ser antes de la fecha "hasta".');
  }
  return { desde: inicio, hasta: fin };
}

export async function ventas(filtros) {
  const { desde, hasta } = periodo(filtros);
  const [resumen, vendedores, vehiculos, detalle] = await Promise.all([
    reporteRepository.resumen(desde, hasta),
    reporteRepository.porVendedor(desde, hasta),
    reporteRepository.topVehiculos(desde, hasta),
    reporteRepository.ventas(desde, hasta),
  ]);
  return { desde, hasta, resumen, vendedores, vehiculos, ventas: detalle };
}

// HU-15: el dashboard muestra el mes actual o el año actual
export const PERIODOS_DASHBOARD = ['mes', 'anio'];

export async function dashboard({ periodo: tipo = 'mes' } = {}) {
  if (!PERIODOS_DASHBOARD.includes(tipo)) {
    throw new ErrorDeNegocio(400, 'Elige el período: mes o año.');
  }
  const hoy = hoyGuatemala();
  const desde = tipo === 'mes' ? `${hoy.slice(0, 8)}01` : `${hoy.slice(0, 5)}01-01`;
  const [etapas, cerrados, ventasPeriodo, abiertas] = await Promise.all([
    reporteRepository.funnel(),
    reporteRepository.conversion(desde, hoy),
    reporteRepository.resumen(desde, hoy),
    reporteRepository.cotizacionesAbiertas(),
  ]);
  const totalCerrados = cerrados.ganados + cerrados.perdidos;
  return {
    periodo: tipo,
    desde,
    hasta: hoy,
    funnel: etapas,
    conversion: {
      ...cerrados,
      porcentaje: totalCerrados > 0 ? Math.round((cerrados.ganados / totalCerrados) * 100) : null,
    },
    ventas: ventasPeriodo,
    cotizacionesAbiertas: abiertas,
  };
}
