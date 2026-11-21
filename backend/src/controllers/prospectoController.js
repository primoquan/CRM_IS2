// Recibe las peticiones del módulo de prospectos.
import * as prospectoService from '../services/prospectoService.js';

// GET /api/prospectos  (Vendedor: los suyos; Gerente: todos)
export async function listar(req, res) {
  res.json({ prospectos: await prospectoService.listar(req.usuario) });
}

// GET /api/prospectos/vehiculos  (vehículos que se pueden elegir como interés)
export async function listarVehiculos(req, res) {
  res.json({ vehiculos: await prospectoService.listarVehiculosDisponibles() });
}

// POST /api/prospectos  { idCliente | clienteNuevo{...}, idVehiculo, fuente, fechaProximoContacto }  (HU-07)
export async function registrar(req, res) {
  try {
    const prospecto = await prospectoService.registrar(req.body ?? {}, req.usuario);
    res.status(201).json({ prospecto });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ mensaje: 'Ya existe un cliente con ese DPI/NIT o correo. Búscalo en "Cliente existente".' });
    }
    throw error;
  }
}

// GET /api/prospectos/vendedores  (HU-08: vendedores activos para asignar)
export async function listarVendedores(req, res) {
  res.json({ vendedores: await prospectoService.listarVendedores() });
}

// PATCH /api/prospectos/:id/asignar  { idVendedor }  (HU-08, solo Gerente Comercial)
export async function asignar(req, res) {
  const prospecto = await prospectoService.asignarVendedor(req.params.id, req.body?.idVendedor, req.usuario);
  res.json({ prospecto });
}

// PATCH /api/prospectos/:id/etapa  { etapa, fechaProximoContacto?, motivoPerdida? }  (HU-09)
export async function actualizarEtapa(req, res) {
  const prospecto = await prospectoService.actualizarSeguimiento(req.params.id, req.body ?? {}, req.usuario);
  res.json({ prospecto });
}
