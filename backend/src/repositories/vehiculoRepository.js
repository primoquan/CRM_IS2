// Consultas SQL de la tabla vehiculo (HU-07 usa la lista de no vendidos; HU-10 el catálogo completo).
import { query } from '../config/db.js';

const CAMPOS = `id_vehiculo AS id, marca, modelo, anio, condicion, color, precio, kilometraje,
  transmision, combustible, estado`;

// Vehículos que todavía se pueden ofrecer (no vendidos)
export async function listarNoVendidos() {
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM vehiculo WHERE estado <> 'Vendido' ORDER BY marca, modelo, anio DESC`,
  );
  return rows;
}

// Catálogo con filtro opcional por estado (Disponible, Reservado, Vendido)
export async function listar({ estado = null } = {}) {
  const { rows } = await query(
    `SELECT ${CAMPOS} FROM vehiculo
      WHERE ($1::varchar IS NULL OR estado = $1)
      ORDER BY marca, modelo, anio DESC`,
    [estado],
  );
  return rows;
}

export async function buscarPorId(idVehiculo, bd = { query }) {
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
