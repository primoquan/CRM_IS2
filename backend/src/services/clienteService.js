// Reglas para registrar clientes (HU-03).
import * as clienteRepository from '../repositories/clienteRepository.js';
import { CORREO_VALIDO, ErrorDeNegocio } from '../utils/validaciones.js';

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

export function listar() {
  return clienteRepository.listar();
}

export async function registrar(datos, idUsuario) {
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

  // Criterio: avisa si ya existe un cliente con el mismo DPI, NIT o correo
  const duplicado = await clienteRepository.buscarDuplicado({ dpiNit: dpiNit.valor, correo });
  if (duplicado) {
    const campo = dpiNit.valor && duplicado.dpi_nit === dpiNit.valor ? 'ese DPI/NIT' : 'ese correo';
    throw new ErrorDeNegocio(409, `Ya existe un cliente con ${campo}: ${duplicado.nombre}.`);
  }

  // Criterio: queda registrado con la fecha (automática) y el vendedor que lo creó
  const id = await clienteRepository.crear({
    nombre,
    dpiNit: dpiNit.valor,
    telefono,
    correo,
    direccion: direccion || null,
    idUsuarioCreador: idUsuario,
  });
  return clienteRepository.buscarPorId(id);
}
