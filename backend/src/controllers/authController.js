// Recibe las peticiones de autenticación y devuelve la respuesta.
import * as authService from '../services/authService.js';
import { CORREO_VALIDO } from '../utils/validaciones.js';

// POST /api/auth/login  { correo, clave }
export async function login(req, res, next) {
  try {
    const correo = String(req.body?.correo || '').trim();
    const clave = String(req.body?.clave || '');

    if (!CORREO_VALIDO.test(correo) || !clave) {
      return res.status(400).json({ mensaje: 'Escribe tu correo y tu contraseña' });
    }

    const resultado = await authService.iniciarSesion(correo, clave);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/perfil  (con token): devuelve el usuario de la sesión
export function perfil(req, res) {
  res.json({ usuario: req.usuario });
}
