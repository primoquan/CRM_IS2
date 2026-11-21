// Middlewares de seguridad: validan el token JWT y el rol en cada petición protegida.
import jwt from 'jsonwebtoken';
import * as usuarioRepository from '../repositories/usuarioRepository.js';

// Revisa que venga un token válido y que el usuario siga activo.
// Si el administrador desactiva a alguien (HU-02), pierde el acceso en su siguiente petición.
export async function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión' });
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await usuarioRepository.buscarPorId(datos.sub);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ mensaje: 'Tu sesión ya no es válida' });
    }
    req.usuario = { id: usuario.id_usuario, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol };
    next();
  } catch {
    return res.status(401).json({ mensaje: 'Tu sesión venció. Inicia sesión otra vez.' });
  }
}

// Permite pasar solo a los roles indicados. Uso: permitirRoles('Administrador')
export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para esta opción' });
    }
    next();
  };
}
