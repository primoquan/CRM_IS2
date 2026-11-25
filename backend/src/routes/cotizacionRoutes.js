// Rutas de cotizaciones (Entregable 7): generar = Vendedor; consultar = Vendedor (las suyas) y Gerente (todas).
import { Router } from 'express';
import * as cotizacionController from '../controllers/cotizacionController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken, permitirRoles('Vendedor', 'Gerente Comercial'));

router.get('/', cotizacionController.listar);
router.get('/:id', cotizacionController.obtener);
router.post('/', permitirRoles('Vendedor'), cotizacionController.generar);

export default router;
