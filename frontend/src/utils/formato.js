// Formatos de fecha y número para Guatemala.
const FECHA = new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium', timeZone: 'America/Guatemala' });

export function formatearFecha(valor) {
  return valor ? FECHA.format(new Date(valor)) : '';
}

const FECHA_HORA = new Intl.DateTimeFormat('es-GT', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Guatemala',
});

export function formatearFechaHora(valor) {
  return valor ? FECHA_HORA.format(new Date(valor)) : '';
}

const MONEDA = new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ', maximumFractionDigits: 0 });

export function formatearQuetzales(valor) {
  return MONEDA.format(Number(valor));
}

// Fechas sin hora (YYYY-MM-DD), como el próximo contacto: se leen como fecha local, sin zona horaria
const FECHA_CORTA = new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium' });

export function formatearDia(textoFecha) {
  if (!textoFecha) return '';
  const [anio, mes, dia] = String(textoFecha).slice(0, 10).split('-').map(Number);
  return FECHA_CORTA.format(new Date(anio, mes - 1, dia));
}

// Hoy en Guatemala como YYYY-MM-DD (para los campos de fecha)
export function hoyISO(diasExtra = 0) {
  const fecha = new Date(Date.now() + diasExtra * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(fecha);
}
