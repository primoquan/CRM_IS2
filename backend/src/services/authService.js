// Reglas del inicio de sesión (HU-01).
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as usuarioRepository from '../repositories/usuarioRepository.js';
import { ErrorDeNegocio } from '../utils/validaciones.js';

// Se usa cuando el correo no existe, para que la respuesta tarde lo mismo y no se pueda
// adivinar qué correos están registrados.
// Se genera al arrancar con un valor al azar, para no dejar ningún hash escrito en el código.
const HASH_FALSO = bcrypt.hashSync(randomBytes(16).toString('hex'), 10);


export async function iniciarSesion(correo, clave) {
  const usuario = await usuarioRepository.buscarPorCorreo(correo);
  const claveCorrecta = await bcrypt.compare(clave, usuario ? usuario.clave_hash : HASH_FALSO);

  // Criterio: con datos incorrectos no se dice cuál dato está mal
  if (!usuario || !claveCorrecta) {
    throw new ErrorDeNegocio(401, 'Correo o contraseña incorrectos');
  }

  // Criterio: un usuario desactivado no puede entrar
  if (!usuario.activo) {
    throw new ErrorDeNegocio(403, 'Tu usuario está desactivado. Comunícate con el administrador.');
  }

  const datosUsuario = {
    id: usuario.id_usuario,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
  };

  const token = jwt.sign(
    { sub: usuario.id_usuario, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '8h' },
  );

  return { token, usuario: datosUsuario };
}
