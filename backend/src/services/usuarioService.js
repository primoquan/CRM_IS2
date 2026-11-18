// Reglas de la administración de usuarios (HU-02).
import bcrypt from 'bcryptjs';
import * as usuarioRepository from '../repositories/usuarioRepository.js';
import * as rolRepository from '../repositories/rolRepository.js';
import { CORREO_VALIDO, ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

const LARGO_MINIMO_CLAVE = 8;

export function listar() {
  return usuarioRepository.listar();
}

export function listarRoles() {
  return rolRepository.listar();
}

// Revisa y limpia los datos que llegan del formulario.
// En "crear" todo es obligatorio; en "editar" solo se revisa lo que viene.
async function validarDatos(datos, { esNuevo }) {
  const limpios = {};

  if (esNuevo || datos.nombre !== undefined) {
    const nombre = String(datos.nombre ?? '').trim();
    if (nombre.length < 3 || nombre.length > 100) {
      throw new ErrorDeNegocio(400, 'Escribe el nombre completo (de 3 a 100 caracteres).');
    }
    limpios.nombre = nombre;
  }

  if (esNuevo || datos.correo !== undefined) {
    const correo = String(datos.correo ?? '').trim().toLowerCase();
    if (!CORREO_VALIDO.test(correo) || correo.length > 120) {
      throw new ErrorDeNegocio(400, 'Escribe un correo válido, por ejemplo nombre@autoventas.gt.');
    }
    limpios.correo = correo;
  }

  if (esNuevo || datos.idRol !== undefined) {
    const rol = await rolRepository.buscarPorId(Number(datos.idRol));
    if (!rol) {
      throw new ErrorDeNegocio(400, 'Elige un rol: Administrador, Gerente Comercial o Vendedor.');
    }
    limpios.idRol = rol.id;
    limpios.nombreRol = rol.nombre;
  }

  // La contraseña es obligatoria al crear; al editar solo se cambia si escriben una nueva
  if (esNuevo || datos.clave) {
    const clave = String(datos.clave ?? '');
    if (clave.length < LARGO_MINIMO_CLAVE) {
      throw new ErrorDeNegocio(400, `La contraseña debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`);
    }
    limpios.claveHash = await bcrypt.hash(clave, 10);
  }

  if (!esNuevo && datos.activo !== undefined) {
    if (typeof datos.activo !== 'boolean') {
      throw new ErrorDeNegocio(400, 'El estado del usuario no es válido.');
    }
    limpios.activo = datos.activo;
  }

  return limpios;
}

export async function crear(datos) {
  const limpios = await validarDatos(datos, { esNuevo: true });

  // Criterio: no permite dos usuarios con el mismo correo
  if (await usuarioRepository.correoEnUso(limpios.correo)) {
    throw new ErrorDeNegocio(409, 'Ya existe un usuario con ese correo.');
  }

  const id = await usuarioRepository.crear(limpios);
  return usuarioRepository.buscarParaAdministrar(id);
}

export async function actualizar(idUsuario, datos, idQuienEdita) {
  if (!UUID_VALIDO.test(idUsuario)) {
    throw new ErrorDeNegocio(404, 'No encontramos ese usuario.');
  }
  const actual = await usuarioRepository.buscarParaAdministrar(idUsuario);
  if (!actual) {
    throw new ErrorDeNegocio(404, 'No encontramos ese usuario.');
  }

  const cambios = await validarDatos(datos, { esNuevo: false });

  if (cambios.correo && (await usuarioRepository.correoEnUso(cambios.correo, idUsuario))) {
    throw new ErrorDeNegocio(409, 'Ya existe un usuario con ese correo.');
  }

  // Un administrador no puede quitarse su propio acceso por error
  if (idUsuario === idQuienEdita) {
    if (cambios.activo === false) {
      throw new ErrorDeNegocio(400, 'No puedes desactivar tu propio usuario.');
    }
    if (cambios.idRol !== undefined && cambios.nombreRol !== 'Administrador') {
      throw new ErrorDeNegocio(400, 'No puedes quitarte el rol de Administrador.');
    }
  }

  // Siempre tiene que quedar al menos un administrador activo
  const dejaDeSerAdminActivo =
    actual.rol === 'Administrador' &&
    actual.activo &&
    (cambios.activo === false || (cambios.nombreRol && cambios.nombreRol !== 'Administrador'));
  if (dejaDeSerAdminActivo && (await usuarioRepository.contarAdministradoresActivos()) <= 1) {
    throw new ErrorDeNegocio(400, 'Debe quedar al menos un administrador activo.');
  }

  await usuarioRepository.actualizar(idUsuario, cambios);
  return usuarioRepository.buscarParaAdministrar(idUsuario);
}
