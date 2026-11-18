// Rutas de la API. Cada módulo (auth, usuarios, clientes, prospectos...) agrega aquí su router.
import { Router } from 'express';
import { query } from '../config/db.js';
import authRoutes from './authRoutes.js';
import usuarioRoutes from './usuarioRoutes.js';
import clienteRoutes from './clienteRoutes.js';
import prospectoRoutes from './prospectoRoutes.js';
import vehiculoRoutes from './vehiculoRoutes.js';
import cotizacionRoutes from './cotizacionRoutes.js';
import reporteRoutes from './reporteRoutes.js';

const router = Router();

// GET /api/health: sirve para comprobar que la API y la base de datos responden
router.get('/health', async (req, res) => {
  try {
    const { rows } = await query('SELECT COUNT(*)::int AS roles FROM rol');
    res.json({ ok: true, baseDeDatos: 'conectada', roles: rows[0].roles });
  } catch (error) {
    res.status(500).json({ ok: false, baseDeDatos: 'sin conexión', detalle: error.message });
  }
});

router.use('/auth', authRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/clientes', clienteRoutes);
router.use('/prospectos', prospectoRoutes);
router.use('/vehiculos', vehiculoRoutes);
router.use('/cotizaciones', cotizacionRoutes);
router.use('/reportes', reporteRoutes);

export default router;
