// Recibe las peticiones de administración de usuarios (HU-02).
import * as usuarioService from '../services/usuarioService.js';

// Si dos personas crean el mismo correo al mismo tiempo, la base de datos lo detiene (UNIQUE)
function esCorreoDuplicado(error) {
  return error.code === '23505';
}

// GET /api/usuarios
export async function listar(req, res) {
  res.json({ usuarios: await usuarioService.listar() });
}

// GET /api/usuarios/roles
export async function listarRoles(req, res) {
  res.json({ roles: await usuarioService.listarRoles() });
}

// POST /api/usuarios  { nombre, correo, idRol, clave }
export async function crear(req, res) {
  try {
    const usuario = await usuarioService.crear(req.body ?? {});
    res.status(201).json({ usuario });
  } catch (error) {
    if (esCorreoDuplicado(error)) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo.' });
    }
    throw error;
  }
}

// PATCH /api/usuarios/:id  { nombre?, correo?, idRol?, clave?, activo? }
export async function actualizar(req, res) {
  try {
    const usuario = await usuarioService.actualizar(req.params.id, req.body ?? {}, req.usuario.id);
    res.json({ usuario });
  } catch (error) {
    if (esCorreoDuplicado(error)) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo.' });
    }
    throw error;
  }
}
