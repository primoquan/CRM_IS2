// Reglas para registrar clientes (HU-03).
import * as clienteRepository from '../repositories/clienteRepository.js';
import { CORREO_VALIDO, ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

// Teléfono de Guatemala: 8 dígitos (puede venir con +502, espacios o guion). Se guarda como 5555-5555.
function normalizarTelefono(texto) {
  const digitos = String(texto ?? '').replace(/^\s*\+?502/, '').replace(/[\s-]/g, '');
  if (!/^[2-7]\d{7}$/.test(digitos)) return null;
  return `${digitos.slice(0, 4)}-${digitos.slice(4)}`;
}

// DPI (13 dígitos) o NIT (números con dígito verificador, que puede ser K).
// "CF" (consumidor final) o vacío se guarda sin DPI/NIT.
function normalizarDpiNit(texto) {
  const valor = String(texto ?? '').toUpperCase().replace(/\s/g, '');
  if (valor === '' || valor === 'CF' || valor === 'C/F') return { valor: null, valido: true };
  const valido = /^\d{13}$/.test(valor) || /^\d{1,12}-?[\dK]$/.test(valor);
  return { valor, valido };
}

// Ficha del cliente (HU-05)
export async function obtener(idCliente) {
  const cliente = UUID_VALIDO.test(idCliente) ? await clienteRepository.buscarPorId(idCliente) : null;
  if (!cliente) {
    throw new ErrorDeNegocio(404, 'No encontramos ese cliente.');
  }
  return cliente;
}

export const CLASIFICACIONES = ['Potencial', 'Activo', 'Frecuente', 'Inactivo'];

export function listar({ buscar, clasificacion } = {}) {
  return clienteRepository.listar({
    buscar: String(buscar ?? '').slice(0, 100),
    // Un filtro que no existe se ignora (muestra todas)
    clasificacion: CLASIFICACIONES.includes(clasificacion) ? clasificacion : null,
  });
}

// HU-06: cambiar la clasificación del cliente
export async function cambiarClasificacion(idCliente, clasificacion, idUsuario) {
  await obtener(idCliente);
  if (!CLASIFICACIONES.includes(clasificacion)) {
    throw new ErrorDeNegocio(400, 'Elige una clasificación: Potencial, Activo, Frecuente o Inactivo.');
  }
  await clienteRepository.actualizarClasificacion(idCliente, clasificacion, idUsuario);
  return clienteRepository.buscarPorId(idCliente);
}

// Revisa y limpia los datos del formulario (se usa al registrar, al editar y desde prospectos)
export function validarDatos(datos) {
  const nombre = String(datos.nombre ?? '').trim();
  if (nombre.length < 3 || nombre.length > 120) {
    throw new ErrorDeNegocio(400, 'Escribe el nombre del cliente (de 3 a 120 caracteres).');
  }

  const telefono = normalizarTelefono(datos.telefono);
  if (!telefono) {
    throw new ErrorDeNegocio(400, 'Escribe un teléfono de 8 dígitos, por ejemplo 5555-1234.');
  }

  const correo = String(datos.correo ?? '').trim().toLowerCase();
  if (!CORREO_VALIDO.test(correo) || correo.length > 120) {
    throw new ErrorDeNegocio(400, 'Escribe un correo válido, por ejemplo cliente@correo.com.');
  }

  const dpiNit = normalizarDpiNit(datos.dpiNit);
  if (!dpiNit.valido) {
    throw new ErrorDeNegocio(400, 'El DPI debe tener 13 dígitos y el NIT su número con dígito verificador (ej. 1234567-8). Déjalo vacío o escribe CF si no lo tiene.');
  }

  const direccion = String(datos.direccion ?? '').trim();
  if (direccion.length > 300) {
    throw new ErrorDeNegocio(400, 'La dirección puede tener hasta 300 caracteres.');
  }

  return { nombre, telefono, correo, dpiNit: dpiNit.valor, direccion: direccion || null };
}

// Criterio HU-03: avisa si ya existe un cliente con el mismo DPI, NIT o correo
export async function revisarDuplicado(limpios, exceptoId = null, bd = undefined) {
  const duplicado = await clienteRepository.buscarDuplicado({ dpiNit: limpios.dpiNit, correo: limpios.correo, exceptoId }, bd);
  if (duplicado) {
    const campo = limpios.dpiNit && duplicado.dpi_nit === limpios.dpiNit ? 'ese DPI/NIT' : 'ese correo';
    throw new ErrorDeNegocio(409, `Ya existe un cliente con ${campo}: ${duplicado.nombre}.`);
  }
}

export async function registrar(datos, idUsuario) {
  const limpios = validarDatos(datos);
  await revisarDuplicado(limpios);

  // Criterio HU-03: queda registrado con la fecha (automática) y el vendedor que lo creó
  const id = await clienteRepository.crear({ ...limpios, idUsuarioCreador: idUsuario });
  return clienteRepository.buscarPorId(id);
}

// HU-04: modificar los datos del cliente, guardando la fecha del cambio
export async function actualizar(idCliente, datos, idUsuario) {
  if (!UUID_VALIDO.test(idCliente) || !(await clienteRepository.buscarPorId(idCliente))) {
    throw new ErrorDeNegocio(404, 'No encontramos ese cliente.');
  }
  const limpios = validarDatos(datos);
  await revisarDuplicado(limpios, idCliente);
  await clienteRepository.actualizar(idCliente, { ...limpios, idUsuarioModifico: idUsuario });
  return clienteRepository.buscarPorId(idCliente);
}
