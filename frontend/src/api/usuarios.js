// Llamadas a la API de administración de usuarios (HU-02).
import { pedir } from './http.js';

export const usuariosApi = {
  listar: () => pedir('/usuarios').then((datos) => datos.usuarios),
  listarRoles: () => pedir('/usuarios/roles').then((datos) => datos.roles),
  crear: (datos) => pedir('/usuarios', { metodo: 'POST', datos }).then((r) => r.usuario),
  actualizar: (id, datos) => pedir(`/usuarios/${id}`, { metodo: 'PATCH', datos }).then((r) => r.usuario),
};
