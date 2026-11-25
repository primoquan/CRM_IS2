// Rutas de reportes (Entregable 7): solo el Gerente Comercial y el Administrador (HU-14).
import { Router } from 'express';
import * as reporteController from '../controllers/reporteController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/ventas', permitirRoles('Gerente Comercial', 'Administrador'), reporteController.ventas);

export default router;
