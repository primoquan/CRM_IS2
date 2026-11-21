// Reglas del historial de interacciones con el cliente (HU-05).
import * as clienteRepository from '../repositories/clienteRepository.js';
import * as interaccionRepository from '../repositories/interaccionRepository.js';
import { ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

export const TIPOS = ['Llamada', 'Visita', 'Correo', 'WhatsApp'];

async function verificarCliente(idCliente) {
  if (!UUID_VALIDO.test(idCliente) || !(await clienteRepository.buscarPorId(idCliente))) {
    throw new ErrorDeNegocio(404, 'No encontramos ese cliente.');
  }
}

export async function listar(idCliente) {
  await verificarCliente(idCliente);
  return interaccionRepository.listarPorCliente(idCliente);
}

// Criterio: guarda fecha (automática), tipo, descripción y el vendedor que la registró
export async function registrar(idCliente, datos, idUsuario) {
  await verificarCliente(idCliente);

  const tipo = String(datos.tipo ?? '');
  if (!TIPOS.includes(tipo)) {
    throw new ErrorDeNegocio(400, 'Elige el tipo: llamada, visita, correo o WhatsApp.');
  }

  const descripcion = String(datos.descripcion ?? '').trim();
  if (descripcion.length < 5 || descripcion.length > 1000) {
    throw new ErrorDeNegocio(400, 'Describe qué se habló con el cliente (de 5 a 1000 caracteres).');
  }

  return interaccionRepository.crear({ idCliente, idUsuario, tipo, descripcion });
}
