// Llamadas a la API de prospectos.
import { pedir } from './http.js';

export const prospectosApi = {
  listar: () => pedir('/prospectos').then((r) => r.prospectos),
  vehiculos: () => pedir('/prospectos/vehiculos').then((r) => r.vehiculos),
  registrar: (datos) => pedir('/prospectos', { metodo: 'POST', datos }).then((r) => r.prospecto),
  // HU-09: cambiar etapa y próximo contacto
  actualizarEtapa: (id, datos) => pedir(`/prospectos/${id}/etapa`, { metodo: 'PATCH', datos }).then((r) => r.prospecto),
  // HU-08: solo el Gerente Comercial
  vendedores: () => pedir('/prospectos/vendedores').then((r) => r.vendedores),
  asignar: (id, idVendedor) =>
    pedir(`/prospectos/${id}/asignar`, { metodo: 'PATCH', datos: { idVendedor } }).then((r) => r.prospecto),
};
