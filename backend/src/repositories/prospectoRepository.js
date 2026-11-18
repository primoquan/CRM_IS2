// Consultas SQL de la tabla prospecto. Siempre con parámetros ($1) para evitar inyección SQL.
import { query } from '../config/db.js';

const CAMPOS = `
  p.id_prospecto AS id, p.etapa, p.fuente, p.fecha_registro, p.fecha_proximo_contacto, p.motivo_perdida,
  c.id_cliente, c.nombre AS cliente, c.telefono AS cliente_telefono,
  v.id_vehiculo, v.marca || ' ' || v.modelo || ' ' || v.anio AS vehiculo,
  a.id_usuario AS id_asignado, a.nombre AS asignado`;

const UNIONES = `
  FROM prospecto p
  JOIN cliente c ON c.id_cliente = p.id_cliente
  LEFT JOIN vehiculo v ON v.id_vehiculo = p.id_vehiculo_interes
  LEFT JOIN usuario a ON a.id_usuario = p.id_usuario_asignado`;

// Embudo de prospectos: el Vendedor ve los suyos (idAsignado) y el Gerente ve todos (null)
export async function listar({ idAsignado = null } = {}) {
  const { rows } = await query(
    `SELECT ${CAMPOS}
     ${UNIONES}
      WHERE ($1::uuid IS NULL OR p.id_usuario_asignado = $1::uuid)
      ORDER BY p.fecha_registro DESC`,
    [idAsignado],
  );
  return rows;
}

export async function buscarPorId(idProspecto) {
  const { rows } = await query(`SELECT ${CAMPOS} ${UNIONES} WHERE p.id_prospecto = $1`, [idProspecto]);
  return rows[0] || null;
}

// La etapa inicial (Nuevo) la pone la base de datos
export async function crear({ idCliente, idVehiculo, fuente, fechaProximoContacto, idAsignado, idCreador }, bd = { query }) {
  const { rows } = await bd.query(
    `INSERT INTO prospecto (id_cliente, id_vehiculo_interes, fuente, fecha_proximo_contacto, id_usuario_asignado, id_usuario_creador)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_prospecto AS id`,
    [idCliente, idVehiculo, fuente, fechaProximoContacto, idAsignado, idCreador],
  );
  return rows[0].id;
}
