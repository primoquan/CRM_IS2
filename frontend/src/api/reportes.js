// Llamadas a la API de reportes (HU-14).
import { pedir } from './http.js';

export const reportesApi = {
  ventas: ({ desde, hasta }) => pedir(`/reportes/ventas?${new URLSearchParams({ desde, hasta })}`),
};
