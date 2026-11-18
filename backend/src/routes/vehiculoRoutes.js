// Rutas del catálogo (Entregable 7): consultar = todos; registrar y editar = Administrador.
import { Router } from 'express';
import * as vehiculoController from '../controllers/vehiculoController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/', vehiculoController.listar);
router.get('/inventario', vehiculoController.inventario);
router.get('/para-cotizar', vehiculoController.paraCotizar);
router.post('/', permitirRoles('Administrador'), vehiculoController.registrar);
router.put('/:id', permitirRoles('Administrador'), vehiculoController.actualizar);

export default router;
