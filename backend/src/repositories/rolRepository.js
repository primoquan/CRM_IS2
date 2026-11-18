import { query } from '../config/db.js';

export async function listar() {
  const { rows } = await query('SELECT id_rol AS id, nombre_rol AS nombre FROM rol ORDER BY id_rol');
  return rows;
}

export async function buscarPorId(idRol) {
  const { rows } = await query('SELECT id_rol AS id, nombre_rol AS nombre FROM rol WHERE id_rol = $1', [idRol]);
  return rows[0] || null;
}
