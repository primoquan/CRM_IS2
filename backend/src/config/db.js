// Conexión a PostgreSQL (Supabase) con un pool de conexiones.
// Todas las consultas del proyecto pasan por aquí, siempre con parámetros ($1, $2...)
// para evitar inyección SQL.
import pg from 'pg';

// Las columnas DATE (sin hora, como la vigencia o el próximo contacto) se devuelven como texto
// "AAAA-MM-DD". Si no, Node las convierte a fecha con hora y se pueden correr un día según la zona horaria.
pg.types.setTypeParser(1082, (valor) => valor);

const usaSSL = !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || '');

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: usaSSL ? { rejectUnauthorized: false } : false,
  // En Vercel cada función abre su propia conexión: con 1 no se acaban las del plan gratis de Supabase
  max: process.env.VERCEL ? 1 : 10,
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
