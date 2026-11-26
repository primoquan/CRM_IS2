// Entrada de la API en Vercel. Vercel no deja un servidor encendido (no usa app.listen):
// corre la app de Express como una función cada vez que llega una petición.
// En la compu se sigue usando src/server.js (npm run dev).
import app from '../src/app.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Falta JWT_SECRET en las variables de entorno de Vercel (mínimo 32 caracteres).');
}

export default app;
