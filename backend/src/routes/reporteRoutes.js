// Rutas de reportes (Entregable 7): reportes = Gerente Comercial y Administrador (HU-14);
// dashboard = Gerente Comercial (HU-15).
import { Router } from 'express';
import * as reporteController from '../controllers/reporteController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/ventas', permitirRoles('Gerente Comercial', 'Administrador'), reporteController.ventas);
router.get('/dashboard', permitirRoles('Gerente Comercial'), reporteController.dashboard);

export default router;
