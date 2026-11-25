// Llamadas a la API de cotizaciones.
import { pedir } from './http.js';

export const cotizacionesApi = {
  listar: () => pedir('/cotizaciones').then((r) => r.cotizaciones),
  obtener: (id) => pedir(`/cotizaciones/${id}`).then((r) => r.cotizacion),
  generar: (datos) => pedir('/cotizaciones', { metodo: 'POST', datos }).then((r) => r.cotizacion),
};
