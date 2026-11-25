// Recibe las peticiones del catálogo de vehículos.
import * as vehiculoService from '../services/vehiculoService.js';

// GET /api/vehiculos?estado=Disponible
export async function listar(req, res) {
  res.json({ vehiculos: await vehiculoService.listar({ estado: req.query.estado }) });
}

// POST /api/vehiculos  (HU-10, solo Administrador)
export async function registrar(req, res) {
  res.status(201).json({ vehiculo: await vehiculoService.registrar(req.body ?? {}) });
}

// PUT /api/vehiculos/:id  (HU-10, solo Administrador)
export async function actualizar(req, res) {
  res.json({ vehiculo: await vehiculoService.actualizar(req.params.id, req.body ?? {}) });
}
