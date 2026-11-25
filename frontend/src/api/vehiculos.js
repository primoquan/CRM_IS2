// Llamadas a la API del catálogo de vehículos.
import { pedir } from './http.js';

export const vehiculosApi = {
  // HU-11: filtros { estado, marca, condicion, precioMin, precioMax }; los vacíos no se mandan
  listar: (filtros = {}) => {
    const parametros = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor !== '' && valor != null));
    const consulta = parametros.toString();
    return pedir(`/vehiculos${consulta ? `?${consulta}` : ''}`).then((r) => r.vehiculos);
  },
  inventario: () => pedir('/vehiculos/inventario').then((r) => r.inventario),
  paraCotizar: () => pedir('/vehiculos/para-cotizar').then((r) => r.vehiculos),
  registrar: (datos) => pedir('/vehiculos', { metodo: 'POST', datos }).then((r) => r.vehiculo),
  actualizar: (id, datos) => pedir(`/vehiculos/${id}`, { metodo: 'PUT', datos }).then((r) => r.vehiculo),
};
