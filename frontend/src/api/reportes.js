// Llamadas a la API de reportes (HU-14) y del dashboard (HU-15).
import { pedir } from './http.js';

export const reportesApi = {
  ventas: ({ desde, hasta }) => pedir(`/reportes/ventas?${new URLSearchParams({ desde, hasta })}`),
  dashboard: (periodo) => pedir(`/reportes/dashboard?periodo=${periodo}`),
};
