// Rutas de clientes. Permisos según el diseño de APIs del Entregable 7:
// consultar = todos los roles; registrar = Vendedor y Administrador.
import { Router } from 'express';
import * as clienteController from '../controllers/clienteController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/', clienteController.listar);
router.post('/', permitirRoles('Vendedor', 'Administrador'), clienteController.registrar);

export default router;
