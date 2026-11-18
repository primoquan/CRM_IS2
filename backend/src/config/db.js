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
