// Consultas SQL de la tabla cotizacion (HU-12). Siempre con parámetros ($1).
import { query } from '../config/db.js';

// Conexión por defecto; dentro de una transacción se pasa la del cliente de la transacción
const CONEXION = { query };

// Fecha de hoy en Guatemala (Supabase trabaja en UTC)
const HOY_GT = `(NOW() AT TIME ZONE 'America/Guatemala')::date`;

const CAMPOS = `
  co.id_cotizacion AS id, co.numero_cotizacion AS numero, co.fecha_emision, co.vigencia_dias,
  (co.fecha_emision + co.vigencia_dias) AS vigente_hasta,
  co.precio_lista, co.descuento, co.total,
  -- Una cotización Enviada cuya vigencia ya pasó se muestra como Vencida
  CASE WHEN co.estado = 'Enviada' AND co.fecha_emision + co.vigencia_dias < ${HOY_GT}
       THEN 'Vencida' ELSE co.estado END AS estado,
  p.id_prospecto, p.etapa AS etapa_prospecto,
  c.id_cliente, c.nombre AS cliente, c.telefono AS cliente_telefono, c.correo AS cliente_correo, c.dpi_nit AS cliente_dpi_nit,
  v.id_vehiculo, v.marca, v.modelo, v.anio, v.condicion, v.color, v.kilometraje, v.transmision, v.combustible,
  u.id_usuario AS id_vendedor, u.nombre AS vendedor, u.correo AS vendedor_correo,
  -- HU-13: si ya se convirtió en venta
  ve.id_venta, ve.fecha_venta, ve.forma_pago, ve.monto_final`;

const UNIONES = `
  FROM cotizacion co
  JOIN prospecto p ON p.id_prospecto = co.id_prospecto
  JOIN cliente c ON c.id_cliente = p.id_cliente
  JOIN vehiculo v ON v.id_vehiculo = co.id_vehiculo
  JOIN usuario u ON u.id_usuario = co.id_usuario
  LEFT JOIN venta ve ON ve.id_cotizacion = co.id_cotizacion`;

// El Vendedor ve las suyas (idVendedor) y el Gerente todas (null)
export async function listar({ idVendedor = null } = {}) {
  const { rows } = await query(
    `SELECT ${CAMPOS} ${UNIONES}
      WHERE ($1::uuid IS NULL OR co.id_usuario = $1::uuid)
      ORDER BY co.fecha_emision DESC, co.numero_cotizacion DESC`,
    [idVendedor],
  );
  return rows;
}

export async function buscarPorId(idCotizacion) {
  const { rows } = await query(`SELECT ${CAMPOS} ${UNIONES} WHERE co.id_cotizacion = $1`, [idCotizacion]);
  return rows[0] || null;
}

// Número correlativo: COT-<año>-<4 dígitos>
export async function siguienteNumero(bd) {
  const { rows } = await bd.query(
    `SELECT 'COT-' || EXTRACT(YEAR FROM ${HOY_GT})::int || '-' || LPAD(nextval('cotizacion_correlativo')::text, 4, '0') AS numero`,
  );
  return rows[0].numero;
}

export async function crear(datos, bd) {
  const { rows } = await bd.query(
    `INSERT INTO cotizacion
       (id_prospecto, id_vehiculo, id_usuario, numero_cotizacion, fecha_emision, vigencia_dias, precio_lista, descuento, total)
     VALUES ($1, $2, $3, $4, ${HOY_GT}, $5, $6, $7, $8)
     RETURNING id_cotizacion AS id`,
    [datos.idProspecto, datos.idVehiculo, datos.idUsuario, datos.numero, datos.vigenciaDias, datos.precioLista, datos.descuento, datos.total],
  );
  return rows[0].id;
}

// HU-13: cambiar el estado (Aceptada, Rechazada o Vencida)
export async function cambiarEstado(idCotizacion, estado, bd = CONEXION) {
  await bd.query(`UPDATE cotizacion SET estado = $1 WHERE id_cotizacion = $2`, [estado, idCotizacion]);
}

// HU-13: lee la cotización bloqueándola dentro de la transacción, para que dos personas
// no la conviertan en venta al mismo tiempo
export async function bloquearParaVenta(idCotizacion, bd) {
  const { rows } = await bd.query(
    `SELECT co.id_cotizacion AS id, co.estado, co.total, co.id_vehiculo, co.id_prospecto, co.id_usuario,
            (co.fecha_emision + co.vigencia_dias) < ${HOY_GT} AS vencida,
            p.id_cliente
       FROM cotizacion co
       JOIN prospecto p ON p.id_prospecto = co.id_prospecto
      WHERE co.id_cotizacion = $1
      FOR UPDATE OF co`,
    [idCotizacion],
  );
  return rows[0] || null;
}
