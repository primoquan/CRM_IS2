// Rutas de prospectos. Permisos según el diseño de APIs del Entregable 7:
// consultar y registrar = Vendedor y Gerente Comercial.
import { Router } from 'express';
import * as prospectoController from '../controllers/prospectoController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken, permitirRoles('Vendedor', 'Gerente Comercial'));

router.get('/', prospectoController.listar);
router.get('/vehiculos', prospectoController.listarVehiculos);
router.post('/', prospectoController.registrar);

export default router;
