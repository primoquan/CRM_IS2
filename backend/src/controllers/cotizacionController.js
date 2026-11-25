// Recibe las peticiones de cotizaciones.
import * as cotizacionService from '../services/cotizacionService.js';

// GET /api/cotizaciones  (Vendedor: las suyas; Gerente: todas)
export async function listar(req, res) {
  res.json({ cotizaciones: await cotizacionService.listar(req.usuario) });
}

// GET /api/cotizaciones/:id  (detalle para ver e imprimir)
export async function obtener(req, res) {
  res.json({ cotizacion: await cotizacionService.obtener(req.params.id, req.usuario) });
}

// POST /api/cotizaciones  { idProspecto, idVehiculo, descuento?, vigenciaDias? }  (HU-12, Vendedor)
export async function generar(req, res) {
  res.status(201).json({ cotizacion: await cotizacionService.generar(req.body ?? {}, req.usuario) });
}
