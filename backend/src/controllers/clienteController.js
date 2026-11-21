// Recibe las peticiones del módulo de clientes.
import * as clienteService from '../services/clienteService.js';
import * as interaccionService from '../services/interaccionService.js';

// GET /api/clientes?buscar=texto&clasificacion=Activo
// (HU-04: buscar por nombre, teléfono, correo o DPI/NIT; HU-06: filtrar por clasificación)
export async function listar(req, res) {
  const { buscar, clasificacion } = req.query;
  res.json({ clientes: await clienteService.listar({ buscar, clasificacion }) });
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

// PUT /api/clientes/:id  { nombre, telefono, correo, dpiNit?, direccion? }  (HU-04)
export async function actualizar(req, res) {
  try {
    const cliente = await clienteService.actualizar(req.params.id, req.body ?? {}, req.usuario.id);
    res.json({ cliente });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ mensaje: 'Ya existe un cliente con ese DPI/NIT o correo.' });
    }
    throw error;
  }
}

// GET /api/clientes/:id  (ficha del cliente)
export async function obtener(req, res) {
  res.json({ cliente: await clienteService.obtener(req.params.id) });
}

// GET /api/clientes/:id/interacciones  (HU-05: historial, de la más reciente a la más antigua)
export async function listarInteracciones(req, res) {
  res.json({ interacciones: await interaccionService.listar(req.params.id) });
}

// POST /api/clientes/:id/interacciones  { tipo, descripcion }  (HU-05)
export async function registrarInteraccion(req, res) {
  const interaccion = await interaccionService.registrar(req.params.id, req.body ?? {}, req.usuario.id);
  res.status(201).json({ interaccion });
}

// PATCH /api/clientes/:id/clasificacion  { clasificacion }  (HU-06, solo Gerente Comercial)
export async function cambiarClasificacion(req, res) {
  const cliente = await clienteService.cambiarClasificacion(req.params.id, req.body?.clasificacion, req.usuario.id);
  res.json({ cliente });
}
