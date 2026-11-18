// Consultas SQL de la tabla cliente. Siempre con parámetros ($1) para evitar inyección SQL.
import { query } from '../config/db.js';

const CAMPOS_CLIENTE = `
  c.id_cliente AS id, c.nombre, c.dpi_nit, c.telefono, c.correo, c.direccion,
  c.clasificacion, c.creado_en, u.nombre AS registrado_por`;

export async function listar() {
  const { rows } = await query(
    `SELECT ${CAMPOS_CLIENTE}
       FROM cliente c
       LEFT JOIN usuario u ON u.id_usuario = c.id_usuario_creador
      ORDER BY c.creado_en DESC, c.nombre`,
  );
  return rows;
}

export async function buscarPorId(idCliente) {
  const { rows } = await query(
    `SELECT ${CAMPOS_CLIENTE}
       FROM cliente c
       LEFT JOIN usuario u ON u.id_usuario = c.id_usuario_creador
      WHERE c.id_cliente = $1`,
    [idCliente],
  );
  return rows[0] || null;
}

// Devuelve el cliente que ya usa ese DPI/NIT o ese correo (para avisar del duplicado)
export async function buscarDuplicado({ dpiNit, correo }) {
  const { rows } = await query(
    `SELECT nombre, dpi_nit, correo
       FROM cliente
      WHERE ($1::varchar IS NOT NULL AND dpi_nit = $1)
         OR LOWER(correo) = LOWER($2)
      LIMIT 1`,
    [dpiNit, correo],
  );
  return rows[0] || null;
}

export async function crear({ nombre, dpiNit, telefono, correo, direccion, idUsuarioCreador }) {
  const { rows } = await query(
    `INSERT INTO cliente (nombre, dpi_nit, telefono, correo, direccion, id_usuario_creador)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_cliente AS id`,
    [nombre, dpiNit, telefono, correo, direccion, idUsuarioCreador],
  );
  return rows[0].id;
}
