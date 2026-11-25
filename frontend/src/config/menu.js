// Opciones del menú, qué roles las ven (HU-01: "ve el menú de su rol") y para qué sirve cada una.
// Cuando se programe cada módulo, se reemplaza su pantalla "Próximamente" por la real en App.jsx.
import { Car, ChartColumn, FileText, Handshake, House, UserCog, Users } from 'lucide-react';

export const ROLES = {
  ADMIN: 'Administrador',
  GERENTE: 'Gerente Comercial',
  VENDEDOR: 'Vendedor',
};

const TODOS = [ROLES.ADMIN, ROLES.GERENTE, ROLES.VENDEDOR];

// Clasificaciones del cliente (HU-06). Todo cliente nuevo inicia como Potencial.
export const CLASIFICACIONES = ['Potencial', 'Activo', 'Frecuente', 'Inactivo'];

export const MENU = [
  { ruta: '/', texto: 'Inicio', icono: House, roles: TODOS },
  {
    ruta: '/usuarios',
    texto: 'Usuarios',
    icono: UserCog,
    roles: [ROLES.ADMIN],
    historia: 'HU-02',
    descripcion: 'Crear usuarios, asignarles un rol y desactivar accesos.',
  },
  {
    ruta: '/clientes',
    texto: 'Clientes',
    icono: Users,
    roles: TODOS,
    historia: 'HU-03 a HU-06',
    descripcion: 'Registrar clientes, ver su historial de contacto y clasificarlos.',
  },
  {
    ruta: '/prospectos',
    texto: 'Prospectos',
    icono: Handshake,
    roles: [ROLES.GERENTE, ROLES.VENDEDOR],
    historia: 'HU-07 a HU-09',
    descripcion: 'Dar seguimiento a cada interesado, desde Nuevo hasta Ganado o Perdido.',
  },
  {
    ruta: '/vehiculos',
    texto: 'Vehículos',
    icono: Car,
    roles: TODOS,
    historia: 'HU-10 y HU-11',
    descripcion: 'Consultar el catálogo y la disponibilidad de cada unidad.',
  },
  {
    ruta: '/cotizaciones',
    texto: 'Cotizaciones',
    icono: FileText,
    roles: [ROLES.GERENTE, ROLES.VENDEDOR],
    historia: 'HU-12 y HU-13',
    descripcion: 'Preparar cotizaciones y convertir las aceptadas en venta.',
  },
  {
    ruta: '/reportes',
    texto: 'Reportes',
    icono: ChartColumn,
    roles: [ROLES.ADMIN, ROLES.GERENTE],
    historia: 'HU-14',
    descripcion: 'Ventas por período, rendimiento de cada vendedor y vehículos más vendidos.',
  },
];

export function menuDelRol(rol) {
  return MENU.filter((opcion) => opcion.roles.includes(rol));
}
