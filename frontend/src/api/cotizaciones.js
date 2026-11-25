// Llamadas a la API de cotizaciones.
import { pedir } from './http.js';

export const cotizacionesApi = {
  listar: () => pedir('/cotizaciones').then((r) => r.cotizaciones),
  obtener: (id) => pedir(`/cotizaciones/${id}`).then((r) => r.cotizacion),
  generar: (datos) => pedir('/cotizaciones', { metodo: 'POST', datos }).then((r) => r.cotizacion),
  // HU-13
  cambiarEstado: (id, estado) =>
    pedir(`/cotizaciones/${id}/estado`, { metodo: 'PATCH', datos: { estado } }).then((r) => r.cotizacion),
  convertirEnVenta: (id, formaPago) =>
    pedir(`/cotizaciones/${id}/convertir-venta`, { metodo: 'POST', datos: { formaPago } }).then((r) => r.cotizacion),
};
