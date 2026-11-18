// Llamadas a la API de clientes.
import { pedir } from './http.js';

export const clientesApi = {
  listar: (buscar = '') =>
    pedir(`/clientes${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`).then((datos) => datos.clientes),
  registrar: (datos) => pedir('/clientes', { metodo: 'POST', datos }).then((r) => r.cliente),
  actualizar: (id, datos) => pedir(`/clientes/${id}`, { metodo: 'PUT', datos }).then((r) => r.cliente),
};
