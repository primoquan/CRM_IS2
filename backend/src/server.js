// Punto de entrada: carga las variables del .env y levanta la API.
import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Falta JWT_SECRET en el .env (mínimo 32 caracteres). Revisa backend/.env.example');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API de AutoVentas CRM en http://localhost:${PORT}/api`);
});
