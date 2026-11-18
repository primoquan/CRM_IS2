// Configuración de Express: middlewares generales, rutas y manejo de errores.
import express from 'express';
import cors from 'cors';
import rutas from './routes/index.js';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api', rutas);

// Ruta que no existe
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Errores no controlados: se registran en la consola y al usuario se le da un mensaje general
app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({ mensaje: error.status ? error.message : 'Error interno del servidor' });
});

export default app;
