// Llamadas a la API de clientes.
import { pedir } from './http.js';

export const clientesApi = {
  listar: () => pedir('/clientes').then((datos) => datos.clientes),
  registrar: (datos) => pedir('/clientes', { metodo: 'POST', datos }).then((r) => r.cliente),
};
