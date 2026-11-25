// Controlador de reportes (HU-14) y dashboard (HU-15).
import * as reporteService from '../services/reporteService.js';

// GET /api/reportes/ventas?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
export async function ventas(req, res) {
  res.json(await reporteService.ventas(req.query));
}

// GET /api/reportes/dashboard?periodo=mes|anio  (HU-15)
export async function dashboard(req, res) {
  res.json(await reporteService.dashboard(req.query));
}
