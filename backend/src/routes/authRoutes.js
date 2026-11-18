import { Router } from 'express';
import { login, perfil } from '../controllers/authController.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.post('/login', login);
router.get('/perfil', verificarToken, perfil);

export default router;
