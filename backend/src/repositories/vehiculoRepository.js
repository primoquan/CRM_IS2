// Consultas SQL de la tabla vehiculo.
// Por ahora solo lo que necesitan los prospectos (HU-07). La HU-10 y la HU-11 agregan el catálogo completo.
import { query } from '../config/db.js';

// Vehículos que todavía se pueden ofrecer (no vendidos)
export async function listarNoVendidos() {
  const { rows } = await query(
    `SELECT id_vehiculo AS id, marca, modelo, anio, condicion, precio, estado
       FROM vehiculo
      WHERE estado <> 'Vendido'
      ORDER BY marca, modelo, anio DESC`,
  );
  return rows;
}

export async function buscarPorId(idVehiculo, bd = { query }) {
  const { rows } = await bd.query(
    `SELECT id_vehiculo AS id, marca, modelo, anio, estado FROM vehiculo WHERE id_vehiculo = $1`,
    [idVehiculo],
  );
  return rows[0] || null;
}
