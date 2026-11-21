// Llamadas a la API de prospectos.
import { pedir } from './http.js';

export const prospectosApi = {
  listar: () => pedir('/prospectos').then((r) => r.prospectos),
  vehiculos: () => pedir('/prospectos/vehiculos').then((r) => r.vehiculos),
  registrar: (datos) => pedir('/prospectos', { metodo: 'POST', datos }).then((r) => r.prospecto),
};
