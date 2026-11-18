// Rutas de usuarios: todas exigen sesión y rol Administrador (HU-02: "solo el Administrador ve esta opción").
import { Router } from 'express';
import * as usuarioController from '../controllers/usuarioController.js';
import { permitirRoles, verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken, permitirRoles('Administrador'));

router.get('/', usuarioController.listar);
router.get('/roles', usuarioController.listarRoles);
router.post('/', usuarioController.crear);
router.patch('/:id', usuarioController.actualizar);

export default router;
