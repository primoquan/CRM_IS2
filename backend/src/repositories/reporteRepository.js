// HU-14 (reportes de ventas) y HU-15 (dashboard). Las fechas se comparan en hora de Guatemala.
import { query } from '../config/db.js';

const DIA_VENTA = `(ve.fecha_venta AT TIME ZONE 'America/Guatemala')::date`;
const EN_PERIODO = `${DIA_VENTA} BETWEEN $1::date AND $2::date`;

// Total vendido y número de ventas del período
export async function resumen(desde, hasta) {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS ventas, COALESCE(SUM(ve.monto_final), 0) AS total
       FROM venta ve
      WHERE ${EN_PERIODO}`,
    [desde, hasta],
  );
  return rows[0];
}

// Rendimiento por vendedor: todos los vendedores activos (aunque no hayan vendido)
// y cualquier otro usuario que tenga ventas en el período
export async function porVendedor(desde, hasta) {
  const { rows } = await query(
    `SELECT u.id_usuario AS id, u.nombre, u.activo,
            COUNT(ve.id_venta)::int AS ventas,
            COALESCE(SUM(ve.monto_final), 0) AS total
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
       LEFT JOIN venta ve ON ve.id_usuario = u.id_usuario AND ${EN_PERIODO}
      GROUP BY u.id_usuario, u.nombre, u.activo, r.nombre_rol
     HAVING (r.nombre_rol = 'Vendedor' AND u.activo) OR COUNT(ve.id_venta) > 0
      ORDER BY total DESC, ventas DESC, u.nombre`,
    [desde, hasta],
  );
  return rows;
}

// Top 5 de vehículos más vendidos (por marca, modelo y año)
export async function topVehiculos(desde, hasta) {
  const { rows } = await query(
    `SELECT v.marca, v.modelo, v.anio, COUNT(*)::int AS ventas, SUM(ve.monto_final) AS total
       FROM venta ve
       JOIN vehiculo v ON v.id_vehiculo = ve.id_vehiculo
      WHERE ${EN_PERIODO}
      GROUP BY v.marca, v.modelo, v.anio
      ORDER BY ventas DESC, total DESC, v.marca, v.modelo
      LIMIT 5`,
    [desde, hasta],
  );
  return rows;
}

// Detalle de las ventas del período (la más reciente primero)
export async function ventas(desde, hasta) {
  const { rows } = await query(
    `SELECT ve.id_venta AS id, ve.fecha_venta, ve.monto_final, ve.forma_pago,
            co.id_cotizacion, co.numero_cotizacion AS numero,
            c.nombre AS cliente, u.nombre AS vendedor,
            v.marca, v.modelo, v.anio
       FROM venta ve
       JOIN cotizacion co ON co.id_cotizacion = ve.id_cotizacion
       JOIN cliente c ON c.id_cliente = ve.id_cliente
       JOIN usuario u ON u.id_usuario = ve.id_usuario
       JOIN vehiculo v ON v.id_vehiculo = ve.id_vehiculo
      WHERE ${EN_PERIODO}
      ORDER BY ve.fecha_venta DESC`,
    [desde, hasta],
  );
  return rows;
}

// ---------- HU-15: dashboard ----------

const ETAPAS = ['Nuevo', 'Contactado', 'Cotizado', 'En negociación', 'Ganado', 'Perdido'];

// Funnel: cuántos prospectos hay hoy en cada etapa (las 6, aunque tengan 0)
export async function funnel() {
  const { rows } = await query(
    `SELECT e.etapa, COUNT(p.id_prospecto)::int AS prospectos
       FROM UNNEST($1::text[]) WITH ORDINALITY AS e (etapa, orden)
       LEFT JOIN prospecto p ON p.etapa = e.etapa
      GROUP BY e.etapa, e.orden
      ORDER BY e.orden`,
    [ETAPAS],
  );
  return rows;
}

// Conversión del período: prospectos ganados entre prospectos cerrados (ganados + perdidos)
export async function conversion(desde, hasta) {
  const { rows } = await query(
    `SELECT COUNT(*) FILTER (WHERE etapa = 'Ganado')::int AS ganados,
            COUNT(*) FILTER (WHERE etapa = 'Perdido')::int AS perdidos
       FROM prospecto
      WHERE etapa IN ('Ganado', 'Perdido')
        AND (cerrado_en AT TIME ZONE 'America/Guatemala')::date BETWEEN $1::date AND $2::date`,
    [desde, hasta],
  );
  return rows[0];
}

// Cotizaciones abiertas: enviadas que no han vencido y aceptadas que aún no son venta
export async function cotizacionesAbiertas() {
  const { rows } = await query(
    `SELECT COUNT(*) FILTER (WHERE co.estado = 'Enviada')::int AS enviadas,
            COUNT(*) FILTER (WHERE co.estado = 'Aceptada')::int AS aceptadas,
            COALESCE(SUM(co.total), 0) AS total
       FROM cotizacion co
       LEFT JOIN venta ve ON ve.id_cotizacion = co.id_cotizacion
      WHERE ve.id_venta IS NULL
        AND (co.estado = 'Aceptada'
             OR (co.estado = 'Enviada'
                 AND co.fecha_emision + co.vigencia_dias >= (NOW() AT TIME ZONE 'America/Guatemala')::date))`,
  );
  return rows[0];
}
