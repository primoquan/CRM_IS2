// Punto de entrada: carga las variables del .env y levanta la API.
import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API de AutoVentas CRM en http://localhost:${PORT}/api`);
});
