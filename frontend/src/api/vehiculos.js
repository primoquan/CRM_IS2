// Llamadas a la API del catálogo de vehículos.
import { pedir } from './http.js';

export const vehiculosApi = {
  listar: (estado = '') => pedir(`/vehiculos${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`).then((r) => r.vehiculos),
  registrar: (datos) => pedir('/vehiculos', { metodo: 'POST', datos }).then((r) => r.vehiculo),
  actualizar: (id, datos) => pedir(`/vehiculos/${id}`, { metodo: 'PUT', datos }).then((r) => r.vehiculo),
};
