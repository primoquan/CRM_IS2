// Opciones del menú y qué roles las ven (HU-01: "ve el menú de su rol").
// Cuando se programe cada módulo, se cambia "historia" por la ruta real de su pantalla.
export const ROLES = {
  ADMIN: 'Administrador',
  GERENTE: 'Gerente Comercial',
  VENDEDOR: 'Vendedor',
};

const TODOS = [ROLES.ADMIN, ROLES.GERENTE, ROLES.VENDEDOR];

export const MENU = [
  { ruta: '/', texto: 'Inicio', roles: TODOS },
  { ruta: '/usuarios', texto: 'Usuarios', roles: [ROLES.ADMIN], historia: 'HU-02' },
  { ruta: '/clientes', texto: 'Clientes', roles: TODOS, historia: 'HU-03 a HU-06' },
  { ruta: '/prospectos', texto: 'Prospectos', roles: [ROLES.GERENTE, ROLES.VENDEDOR], historia: 'HU-07 a HU-09' },
  { ruta: '/vehiculos', texto: 'Vehículos', roles: TODOS, historia: 'HU-10 y HU-11' },
  { ruta: '/cotizaciones', texto: 'Cotizaciones', roles: [ROLES.GERENTE, ROLES.VENDEDOR], historia: 'HU-12 y HU-13' },
  { ruta: '/reportes', texto: 'Reportes', roles: [ROLES.ADMIN, ROLES.GERENTE], historia: 'HU-14 y HU-15' },
];

export function menuDelRol(rol) {
  return MENU.filter((opcion) => opcion.roles.includes(rol));
}
