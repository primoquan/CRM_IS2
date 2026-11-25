// Controlador de reportes (HU-14).
import * as reporteService from '../services/reporteService.js';

// GET /api/reportes/ventas?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
export async function ventas(req, res) {
  res.json(await reporteService.ventas(req.query));
}
