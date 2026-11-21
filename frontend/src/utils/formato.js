// Formatos de fecha y número para Guatemala.
const FECHA = new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium', timeZone: 'America/Guatemala' });

export function formatearFecha(valor) {
  return valor ? FECHA.format(new Date(valor)) : '';
}
