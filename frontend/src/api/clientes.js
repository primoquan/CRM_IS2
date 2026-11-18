// Llamadas a la API de clientes.
import { pedir } from './http.js';

export const clientesApi = {
  listar: (buscar = '') =>
    pedir(`/clientes${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`).then((datos) => datos.clientes),
  registrar: (datos) => pedir('/clientes', { metodo: 'POST', datos }).then((r) => r.cliente),
  actualizar: (id, datos) => pedir(`/clientes/${id}`, { metodo: 'PUT', datos }).then((r) => r.cliente),
  obtener: (id) => pedir(`/clientes/${id}`).then((r) => r.cliente),
  // HU-05: historial de interacciones (solo leer y agregar)
  interacciones: (id) => pedir(`/clientes/${id}/interacciones`).then((r) => r.interacciones),
  registrarInteraccion: (id, datos) =>
    pedir(`/clientes/${id}/interacciones`, { metodo: 'POST', datos }).then((r) => r.interaccion),
};
