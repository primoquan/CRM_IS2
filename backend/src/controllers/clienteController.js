// Recibe las peticiones del módulo de clientes.
import * as clienteService from '../services/clienteService.js';

// GET /api/clientes
export async function listar(req, res) {
  res.json({ clientes: await clienteService.listar() });
}

// POST /api/clientes  { nombre, telefono, correo, dpiNit?, direccion? }  (HU-03)
export async function registrar(req, res) {
  try {
    const cliente = await clienteService.registrar(req.body ?? {}, req.usuario.id);
    res.status(201).json({ cliente });
  } catch (error) {
    // Si dos personas registran el mismo cliente al mismo tiempo, la base de datos lo detiene
    if (error.code === '23505') {
      return res.status(409).json({ mensaje: 'Ya existe un cliente con ese DPI/NIT o correo.' });
    }
    throw error;
  }
}
