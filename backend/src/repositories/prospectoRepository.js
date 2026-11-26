// Consultas SQL de la tabla prospecto. Siempre con parámetros ($1) para evitar inyección SQL.
import { query } from '../config/db.js';

// Conexión por defecto; dentro de una transacción se pasa la del cliente de la transacción
const CONEXION = { query };

const CAMPOS = `
  p.id_prospecto AS id, p.etapa, p.fuente, p.fecha_registro, p.fecha_proximo_contacto, p.motivo_perdida,
  c.id_cliente, c.nombre AS cliente, c.telefono AS cliente_telefono,
  v.id_vehiculo, v.marca || ' ' || v.modelo || ' ' || v.anio AS vehiculo,
  a.id_usuario AS id_asignado, a.nombre AS asignado,
  p.asignado_en, q.nombre AS asignado_por,
  -- HU-09: estado del contacto según la fecha de hoy en Guatemala (Supabase trabaja en UTC)
  CASE
    WHEN p.etapa IN ('Ganado', 'Perdido') OR p.fecha_proximo_contacto IS NULL THEN NULL
    WHEN p.fecha_proximo_contacto < (NOW() AT TIME ZONE 'America/Guatemala')::date THEN 'vencido'
    WHEN p.fecha_proximo_contacto = (NOW() AT TIME ZONE 'America/Guatemala')::date THEN 'hoy'
    ELSE 'proximo'
  END AS estado_contacto`;

const UNIONES = `
  FROM prospecto p
  JOIN cliente c ON c.id_cliente = p.id_cliente
  LEFT JOIN vehiculo v ON v.id_vehiculo = p.id_vehiculo_interes
  LEFT JOIN usuario a ON a.id_usuario = p.id_usuario_asignado
  LEFT JOIN usuario q ON q.id_usuario = p.id_usuario_asigno`;

// Embudo de prospectos: el Vendedor ve los suyos (idAsignado) y el Gerente ve todos (null).
// HU-09: primero los que hay que contactar (vencidos y de hoy), luego los próximos por fecha,
// y al final los cerrados (Ganado y Perdido).
export async function listar({ idAsignado = null } = {}) {
  const { rows } = await query(
    `SELECT ${CAMPOS}
     ${UNIONES}
      WHERE ($1::uuid IS NULL OR p.id_usuario_asignado = $1::uuid)
      ORDER BY (p.etapa IN ('Ganado', 'Perdido')),
               p.fecha_proximo_contacto ASC NULLS LAST,
               p.fecha_registro DESC`,
    [idAsignado],
  );
  return rows;
}

export async function buscarPorId(idProspecto) {
  const { rows } = await query(`SELECT ${CAMPOS} ${UNIONES} WHERE p.id_prospecto = $1`, [idProspecto]);
  return rows[0] || null;
}

// La etapa inicial (Nuevo) la pone la base de datos
export async function crear({ idCliente, idVehiculo, fuente, fechaProximoContacto, idAsignado, idCreador }, bd = CONEXION) {
  const { rows } = await bd.query(
    `INSERT INTO prospecto (id_cliente, id_vehiculo_interes, fuente, fecha_proximo_contacto, id_usuario_asignado, id_usuario_creador)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_prospecto AS id`,
    [idCliente, idVehiculo, fuente, fechaProximoContacto, idAsignado, idCreador],
  );
  return rows[0].id;
}

// HU-08: asignar o cambiar el vendedor, guardando quién lo hizo y cuándo
export async function asignar(idProspecto, idVendedor, idUsuarioAsigno) {
  await query(
    `UPDATE prospecto
        SET id_usuario_asignado = $1, id_usuario_asigno = $2, asignado_en = NOW()
      WHERE id_prospecto = $3`,
    [idVendedor, idUsuarioAsigno, idProspecto],
  );
}

// HU-09: cambiar la etapa (y la fecha del próximo contacto). El motivo solo se guarda si es Perdido.
export async function actualizarSeguimiento(idProspecto, { etapa, fechaProximoContacto, motivoPerdida }) {
  await query(
    `UPDATE prospecto
        SET etapa = $1::text, fecha_proximo_contacto = $2, motivo_perdida = $3,
            -- HU-15: al perderse se guarda cuándo se cerró; si se reabre, se borra
            cerrado_en = CASE WHEN $1::text = 'Perdido' THEN COALESCE(cerrado_en, NOW()) ELSE NULL END
      WHERE id_prospecto = $4`,
    [etapa, fechaProximoContacto, motivoPerdida, idProspecto],
  );
}

// HU-12: al cotizar, el prospecto pasa a Cotizado (dentro de la misma transacción)
export async function marcarCotizado(idProspecto, bd = CONEXION) {
  await bd.query(
    `UPDATE prospecto SET etapa = 'Cotizado'
      WHERE id_prospecto = $1 AND etapa IN ('Nuevo', 'Contactado')`,
    [idProspecto],
  );
}
