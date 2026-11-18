// Consultas SQL de la tabla usuario. Siempre con parámetros ($1) para evitar inyección SQL.
import { query } from '../config/db.js';

export async function buscarPorCorreo(correo) {
  const { rows } = await query(
    `SELECT u.id_usuario, u.nombre, u.correo, u.clave_hash, u.activo, r.nombre_rol AS rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE LOWER(u.correo) = LOWER($1)`,
    [correo],
  );
  return rows[0] || null;
}

export async function buscarPorId(idUsuario) {
  const { rows } = await query(
    `SELECT u.id_usuario, u.nombre, u.correo, u.activo, r.nombre_rol AS rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.id_usuario = $1`,
    [idUsuario],
  );
  return rows[0] || null;
}
