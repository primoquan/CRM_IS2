// Consultas SQL de la tabla interaccion (HU-05). Solo hay leer y agregar: no se edita ni se borra.
import { query } from '../config/db.js';

const CAMPOS = `i.id_interaccion AS id, i.fecha, i.tipo, i.descripcion, u.nombre AS registrado_por`;

// Criterio: de la más reciente a la más antigua
export async function listarPorCliente(idCliente) {
  const { rows } = await query(
    `SELECT ${CAMPOS}
       FROM interaccion i
       JOIN usuario u ON u.id_usuario = i.id_usuario
      WHERE i.id_cliente = $1
      ORDER BY i.fecha DESC`,
    [idCliente],
  );
  return rows;
}

export async function crear({ idCliente, idUsuario, tipo, descripcion }) {
  const { rows } = await query(
    `WITH nueva AS (
       INSERT INTO interaccion (id_cliente, id_usuario, tipo, descripcion)
       VALUES ($1, $2, $3, $4)
       RETURNING *
     )
     SELECT nueva.id_interaccion AS id, nueva.fecha, nueva.tipo, nueva.descripcion, u.nombre AS registrado_por
       FROM nueva
       JOIN usuario u ON u.id_usuario = nueva.id_usuario`,
    [idCliente, idUsuario, tipo, descripcion],
  );
  return rows[0];
}
