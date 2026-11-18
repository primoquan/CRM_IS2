// Llamadas a la API de clientes.
import { pedir } from './http.js';

export const clientesApi = {
  // HU-04: buscar por texto. HU-06: filtrar por clasificación.
  listar: ({ buscar = '', clasificacion = '' } = {}) => {
    const parametros = new URLSearchParams();
    if (buscar) parametros.set('buscar', buscar);
    if (clasificacion) parametros.set('clasificacion', clasificacion);
    const consulta = parametros.toString();
    return pedir(`/clientes${consulta ? `?${consulta}` : ''}`).then((datos) => datos.clientes);
  },
  registrar: (datos) => pedir('/clientes', { metodo: 'POST', datos }).then((r) => r.cliente),
  actualizar: (id, datos) => pedir(`/clientes/${id}`, { metodo: 'PUT', datos }).then((r) => r.cliente),
  obtener: (id) => pedir(`/clientes/${id}`).then((r) => r.cliente),
  // HU-06: solo el Gerente Comercial
  cambiarClasificacion: (id, clasificacion) =>
    pedir(`/clientes/${id}/clasificacion`, { metodo: 'PATCH', datos: { clasificacion } }).then((r) => r.cliente),
  // HU-05: historial de interacciones (solo leer y agregar)
  interacciones: (id) => pedir(`/clientes/${id}/interacciones`).then((r) => r.interacciones),
  registrarInteraccion: (id, datos) =>
    pedir(`/clientes/${id}/interacciones`, { metodo: 'POST', datos }).then((r) => r.interaccion),
};
