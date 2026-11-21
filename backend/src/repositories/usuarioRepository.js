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

// ----- Administración de usuarios (HU-02) -----

export async function listar() {
  const { rows } = await query(
    `SELECT u.id_usuario AS id, u.nombre, u.correo, u.activo, u.creado_en,
            r.id_rol, r.nombre_rol AS rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      ORDER BY u.activo DESC, u.nombre`,
  );
  return rows;
}

export async function buscarParaAdministrar(idUsuario) {
  const { rows } = await query(
    `SELECT u.id_usuario AS id, u.nombre, u.correo, u.activo, u.creado_en,
            r.id_rol, r.nombre_rol AS rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.id_usuario = $1`,
    [idUsuario],
  );
  return rows[0] || null;
}

export async function correoEnUso(correo, exceptoId = null) {
  const { rows } = await query(
    `SELECT 1 FROM usuario
      WHERE LOWER(correo) = LOWER($1)
        AND ($2::uuid IS NULL OR id_usuario <> $2::uuid)`,
    [correo, exceptoId],
  );
  return rows.length > 0;
}

export async function contarAdministradoresActivos() {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE r.nombre_rol = 'Administrador' AND u.activo`,
  );
  return rows[0].total;
}

export async function crear({ nombre, correo, claveHash, idRol }) {
  const { rows } = await query(
    `INSERT INTO usuario (nombre, correo, clave_hash, id_rol)
     VALUES ($1, $2, $3, $4)
     RETURNING id_usuario AS id`,
    [nombre, correo, claveHash, idRol],
  );
  return rows[0].id;
}

// Actualiza solo los campos que vienen. Los nombres de columna salen de una lista fija,
// nunca de lo que manda el usuario.
const COLUMNAS_EDITABLES = {
  nombre: 'nombre',
  correo: 'correo',
  idRol: 'id_rol',
  activo: 'activo',
  claveHash: 'clave_hash',
};

export async function actualizar(idUsuario, cambios) {
  const columnas = [];
  const valores = [];
  for (const [campo, columna] of Object.entries(COLUMNAS_EDITABLES)) {
    if (cambios[campo] !== undefined) {
      valores.push(cambios[campo]);
      columnas.push(`${columna} = $${valores.length}`);
    }
  }
  if (columnas.length === 0) return;
  valores.push(idUsuario);
  await query(`UPDATE usuario SET ${columnas.join(', ')} WHERE id_usuario = $${valores.length}`, valores);
}

// HU-08: vendedores a los que se les puede asignar un prospecto (activos y con rol Vendedor)
export async function listarVendedoresActivos() {
  const { rows } = await query(
    `SELECT u.id_usuario AS id, u.nombre
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE r.nombre_rol = 'Vendedor' AND u.activo
      ORDER BY u.nombre`,
  );
  return rows;
}
