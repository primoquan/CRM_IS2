// Configuración de Express: middlewares generales, rutas y manejo de errores.
import express from 'express';
import cors from 'cors';
import rutas from './routes/index.js';

const app = express();

// No anunciar que el servidor usa Express (cabecera X-Powered-By)
app.disable('x-powered-by');

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api', rutas);

// Ruta que no existe
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Manejo de errores: los de negocio (con status, como 401 o 409) se devuelven con su mensaje;
// los demás se registran en la consola y al usuario se le da un mensaje general.
app.use((error, req, res, next) => {
  if (error.status) {
    return res.status(error.status).json({ mensaje: error.message });
  }
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

export default app;
