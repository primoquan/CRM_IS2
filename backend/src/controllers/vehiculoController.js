// Recibe las peticiones del catálogo de vehículos.
import * as vehiculoService from '../services/vehiculoService.js';

// GET /api/vehiculos?estado=&marca=&condicion=&precioMin=&precioMax=  (HU-11)
export async function listar(req, res) {
  const { estado, marca, condicion, precioMin, precioMax } = req.query;
  res.json({ vehiculos: await vehiculoService.listar({ estado, marca, condicion, precioMin, precioMax }) });
}

// GET /api/vehiculos/inventario  (HU-11: unidades por modelo)
export async function inventario(req, res) {
  res.json({ inventario: await vehiculoService.inventario() });
}

// GET /api/vehiculos/para-cotizar  (HU-11: solo Disponibles; lo usa la cotización de la HU-12)
export async function paraCotizar(req, res) {
  res.json({ vehiculos: await vehiculoService.listarParaCotizar() });
}

// POST /api/vehiculos  (HU-10, solo Administrador)
export async function registrar(req, res) {
  res.status(201).json({ vehiculo: await vehiculoService.registrar(req.body ?? {}) });
}

// PUT /api/vehiculos/:id  (HU-10, solo Administrador)
export async function actualizar(req, res) {
  res.json({ vehiculo: await vehiculoService.actualizar(req.params.id, req.body ?? {}) });
}
