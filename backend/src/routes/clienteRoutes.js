// Rutas de clientes. Permisos según el diseño de APIs del Entregable 7:
// consultar = todos los roles; registrar = Vendedor y Administrador; modificar = Vendedor y Gerente Comercial.
// Clasificación (HU-06): solo el Gerente Comercial la cambia.
// Interacciones (HU-05): ver = todos; registrar = Vendedor y Gerente Comercial. No hay rutas para editarlas ni borrarlas.
import { Router } from 'express';
import * as clienteController from '../controllers/clienteController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/', clienteController.listar);
router.post('/', permitirRoles('Vendedor', 'Administrador'), clienteController.registrar);
router.get('/:id', clienteController.obtener);
router.put('/:id', permitirRoles('Vendedor', 'Gerente Comercial'), clienteController.actualizar);
router.patch('/:id/clasificacion', permitirRoles('Gerente Comercial'), clienteController.cambiarClasificacion);
router.get('/:id/interacciones', clienteController.listarInteracciones);
router.post('/:id/interacciones', permitirRoles('Vendedor', 'Gerente Comercial'), clienteController.registrarInteraccion);

export default router;
