// Consultas SQL de la tabla cliente. Siempre con parámetros ($1) para evitar inyección SQL.
import { query } from '../config/db.js';

// Conexión por defecto; dentro de una transacción se pasa la del cliente de la transacción
const CONEXION = { query };

const CAMPOS_CLIENTE = `
  c.id_cliente AS id, c.nombre, c.dpi_nit, c.telefono, c.correo, c.direccion,
  c.clasificacion, c.creado_en, u.nombre AS registrado_por,
  c.actualizado_en, m.nombre AS modificado_por`;

const UNIONES_CLIENTE = `
  FROM cliente c
  LEFT JOIN usuario u ON u.id_usuario = c.id_usuario_creador
  LEFT JOIN usuario m ON m.id_usuario = c.id_usuario_modifico`;

// HU-04: busca por nombre (sin importar tildes), teléfono, correo o DPI/NIT. Sin texto, devuelve todos.
// El teléfono se compara solo con sus dígitos, así "5555 1234" encuentra "5555-1234".
// HU-06: también se puede filtrar por clasificación
export async function listar({ buscar = '', clasificacion = null } = {}) {
  // % y _ son comodines en ILIKE: se escapan para buscarlos como texto normal
  const texto = buscar.trim().replace(/[\\%_]/g, '\\$&');
  const digitos = buscar.replace(/\D/g, '');
  const { rows } = await query(
    `SELECT ${CAMPOS_CLIENTE}
     ${UNIONES_CLIENTE}
      WHERE ($1 = ''
             OR unaccent(c.nombre) ILIKE '%' || unaccent($1) || '%'
             OR c.correo ILIKE '%' || $1 || '%'
             OR c.dpi_nit ILIKE '%' || $1 || '%'
             OR ($2 <> '' AND REPLACE(c.telefono, '-', '') LIKE '%' || $2 || '%'))
        AND ($3::varchar IS NULL OR c.clasificacion = $3)
      ORDER BY c.creado_en DESC, c.nombre
      LIMIT 200`,
    [texto, digitos, clasificacion],
  );
  return rows;
}

// Dentro de una transacción se pasa su conexión (bd): en Vercel el pool tiene una sola
// conexión y, si se pidiera otra, la consulta se quedaría esperando para siempre.
export async function buscarPorId(idCliente, bd = CONEXION) {
  const { rows } = await bd.query(
    `SELECT ${CAMPOS_CLIENTE}
     ${UNIONES_CLIENTE}
      WHERE c.id_cliente = $1`,
    [idCliente],
  );
  return rows[0] || null;
}

// Devuelve el cliente que ya usa ese DPI/NIT o ese correo (para avisar del duplicado)
// exceptoId: al editar, el propio cliente no cuenta como duplicado
// bd: permite usar esta consulta dentro de una transacción (HU-07)
export async function buscarDuplicado({ dpiNit, correo, exceptoId = null }, bd = CONEXION) {
  const { rows } = await bd.query(
    `SELECT nombre, dpi_nit, correo
       FROM cliente
      WHERE (($1::varchar IS NOT NULL AND dpi_nit = $1) OR LOWER(correo) = LOWER($2))
        AND ($3::uuid IS NULL OR id_cliente <> $3::uuid)
      LIMIT 1`,
    [dpiNit, correo, exceptoId],
  );
  return rows[0] || null;
}

export async function crear({ nombre, dpiNit, telefono, correo, direccion, idUsuarioCreador }, bd = CONEXION) {
  const { rows } = await bd.query(
    `INSERT INTO cliente (nombre, dpi_nit, telefono, correo, direccion, id_usuario_creador)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id_cliente AS id`,
    [nombre, dpiNit, telefono, correo, direccion, idUsuarioCreador],
  );
  return rows[0].id;
}

// HU-04: guarda los datos nuevos con la fecha y el usuario del cambio
export async function actualizar(idCliente, { nombre, dpiNit, telefono, correo, direccion, idUsuarioModifico }) {
  await query(
    `UPDATE cliente
        SET nombre = $1, dpi_nit = $2, telefono = $3, correo = $4, direccion = $5,
            actualizado_en = NOW(), id_usuario_modifico = $6
      WHERE id_cliente = $7`,
    [nombre, dpiNit, telefono, correo, direccion, idUsuarioModifico, idCliente],
  );
}

// HU-06: el Gerente Comercial cambia la clasificación (queda como modificación del cliente)
export async function actualizarClasificacion(idCliente, clasificacion, idUsuarioModifico) {
  await query(
    `UPDATE cliente
        SET clasificacion = $1, actualizado_en = NOW(), id_usuario_modifico = $2
      WHERE id_cliente = $3`,
    [clasificacion, idUsuarioModifico, idCliente],
  );
}
