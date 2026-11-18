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
