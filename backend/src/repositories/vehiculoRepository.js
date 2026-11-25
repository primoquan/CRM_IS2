// Consultas SQL de la tabla vehiculo (HU-07 usa la lista de no vendidos; HU-10 el catálogo completo).
import { query } from '../config/db.js';

// Conexión por defecto; dentro de una transacción se pasa la del cliente de la transacción
const CONEXION = { query };

const CAMPOS = `id_vehiculo AS id, marca, modelo, anio, condicion, color, precio, kilometraje,
  transmision, combustible, estado`;

// Vehículos que todavía se pueden ofrecer (no vendidos)
export async function listarNoVendidos() {
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM vehiculo WHERE estado <> 'Vendido' ORDER BY marca, modelo, anio DESC`,
  );
  return rows;
}

// HU-11: catálogo con filtros opcionales por marca, condición, rango de precio y estado
export async function listar({ estado = null, marca = null, condicion = null, precioMin = null, precioMax = null } = {}) {
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM vehiculo
      WHERE ($1::varchar IS NULL OR estado = $1)
        AND ($2::varchar IS NULL OR LOWER(marca) = LOWER($2))
        AND ($3::varchar IS NULL OR condicion = $3)
        AND ($4::numeric IS NULL OR precio >= $4)
        AND ($5::numeric IS NULL OR precio <= $5)
      ORDER BY marca, modelo, anio DESC`,
    [estado, marca, condicion, precioMin, precioMax],
  );
  return rows;
}

// HU-11: inventario básico, cuántas unidades hay de cada modelo según su estado
export async function inventario() {
  const { rows } = await query(
    `SELECT marca, modelo,
            COUNT(*) FILTER (WHERE estado = 'Disponible')::int AS disponibles,
            COUNT(*) FILTER (WHERE estado = 'Reservado')::int AS reservados,
            COUNT(*) FILTER (WHERE estado = 'Vendido')::int AS vendidos
       FROM vehiculo
      GROUP BY marca, modelo
      ORDER BY disponibles DESC, marca, modelo`,
  );
  return rows;
}

export async function buscarPorId(idVehiculo, bd = CONEXION) {
  const { rows } = await bd.query(`SELECT ${CAMPOS} FROM vehiculo WHERE id_vehiculo = $1`, [idVehiculo]);
  return rows[0] || null;
}

// HU-10: el estado inicial (Disponible) lo pone la base de datos
export async function crear(v) {
  const { rows } = await query(
    `INSERT INTO vehiculo (marca, modelo, anio, condicion, color, precio, kilometraje, transmision, combustible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id_vehiculo AS id`,
    [v.marca, v.modelo, v.anio, v.condicion, v.color, v.precio, v.kilometraje, v.transmision, v.combustible],
  );
  return rows[0].id;
}

export async function actualizar(idVehiculo, v) {
  await query(
    `UPDATE vehiculo
        SET marca = $1, modelo = $2, anio = $3, condicion = $4, color = $5, precio = $6,
            kilometraje = $7, transmision = $8, combustible = $9
      WHERE id_vehiculo = $10`,
    [v.marca, v.modelo, v.anio, v.condicion, v.color, v.precio, v.kilometraje, v.transmision, v.combustible, idVehiculo],
  );
}
