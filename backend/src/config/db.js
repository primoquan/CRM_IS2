// Conexión a PostgreSQL (Supabase) con un pool de conexiones.
// Todas las consultas del proyecto pasan por aquí, siempre con parámetros ($1, $2...)
// para evitar inyección SQL.
import pg from 'pg';

const usaSSL = !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || '');

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: usaSSL ? { rejectUnauthorized: false } : false,
  max: 10,
});

// Atajo para hacer una consulta: query('SELECT ... WHERE id = $1', [id])
export function query(texto, parametros) {
  return pool.query(texto, parametros);
}

// Ejecuta varias consultas como una sola transacción: o se guardan todas o ninguna.
// Uso: await transaccion(async (bd) => { await bd.query(...); await bd.query(...); });
export async function transaccion(trabajo) {
  const conexion = await pool.connect();
  try {
    await conexion.query('BEGIN');
    const resultado = await trabajo(conexion);
    await conexion.query('COMMIT');
    return resultado;
  } catch (error) {
    await conexion.query('ROLLBACK');
    throw error;
  } finally {
    conexion.release();
  }
}
