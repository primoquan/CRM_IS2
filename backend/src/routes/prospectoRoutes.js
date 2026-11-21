// Rutas de prospectos. Permisos según el diseño de APIs del Entregable 7:
// consultar, registrar y cambiar etapa = Vendedor y Gerente Comercial (el Vendedor solo los suyos);
// asignar vendedor = solo Gerente Comercial (HU-08).
import { Router } from 'express';
import * as prospectoController from '../controllers/prospectoController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken, permitirRoles('Vendedor', 'Gerente Comercial'));

router.get('/', prospectoController.listar);
router.get('/vehiculos', prospectoController.listarVehiculos);
router.post('/', prospectoController.registrar);
router.get('/vendedores', permitirRoles('Gerente Comercial'), prospectoController.listarVendedores);
router.patch('/:id/asignar', permitirRoles('Gerente Comercial'), prospectoController.asignar);
router.patch('/:id/etapa', prospectoController.actualizarEtapa);

export default router;
