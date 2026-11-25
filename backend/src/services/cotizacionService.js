// Reglas de las cotizaciones (HU-12 generar; la HU-13 agrega el seguimiento y la venta).
import { transaccion } from '../config/db.js';
import * as cotizacionRepository from '../repositories/cotizacionRepository.js';
import * as prospectoRepository from '../repositories/prospectoRepository.js';
import * as vehiculoRepository from '../repositories/vehiculoRepository.js';
import { ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

const VIGENCIA_POR_DEFECTO = 15;

export function listar(usuario) {
  const idVendedor = usuario.rol === 'Vendedor' ? usuario.id : null;
  return cotizacionRepository.listar({ idVendedor });
}

export async function obtener(idCotizacion, usuario) {
  const cotizacion = UUID_VALIDO.test(String(idCotizacion)) ? await cotizacionRepository.buscarPorId(idCotizacion) : null;
  // Un vendedor solo ve sus cotizaciones
  if (!cotizacion || (usuario.rol === 'Vendedor' && cotizacion.id_vendedor !== usuario.id)) {
    throw new ErrorDeNegocio(404, 'No encontramos esa cotización.');
  }
  return cotizacion;
}

export async function generar(datos, usuario) {
  const idProspecto = String(datos.idProspecto ?? '');
  const prospecto = UUID_VALIDO.test(idProspecto) ? await prospectoRepository.buscarPorId(idProspecto) : null;
  if (!prospecto || prospecto.id_asignado !== usuario.id) {
    throw new ErrorDeNegocio(400, 'Elige uno de tus prospectos.');
  }
  if (prospecto.etapa === 'Ganado' || prospecto.etapa === 'Perdido') {
    throw new ErrorDeNegocio(400, `El prospecto de ${prospecto.cliente} está cerrado (${prospecto.etapa}). No se puede cotizar.`);
  }

  // Criterio: solo permite vehículos con estado Disponible
  const idVehiculo = String(datos.idVehiculo ?? '');
  const vehiculo = UUID_VALIDO.test(idVehiculo) ? await vehiculoRepository.buscarPorId(idVehiculo) : null;
  if (!vehiculo) {
    throw new ErrorDeNegocio(400, 'Elige el vehículo a cotizar.');
  }
  if (vehiculo.estado !== 'Disponible') {
    throw new ErrorDeNegocio(400, `El ${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} está ${vehiculo.estado}. Solo se cotizan vehículos disponibles.`);
  }

  // Criterio: toma el precio del catálogo y calcula el total con el descuento
  const precioLista = Number(vehiculo.precio);
  const descuento = Math.round(Number(datos.descuento ?? 0) * 100) / 100;
  if (!Number.isFinite(descuento) || descuento < 0) {
    throw new ErrorDeNegocio(400, 'El descuento no puede ser negativo.');
  }
  if (descuento >= precioLista) {
    throw new ErrorDeNegocio(400, 'El descuento debe ser menor que el precio del vehículo.');
  }

  // Criterio: vigencia por defecto de 15 días
  const vigenciaDias = datos.vigenciaDias === undefined || datos.vigenciaDias === '' ? VIGENCIA_POR_DEFECTO : Number(datos.vigenciaDias);
  if (!Number.isInteger(vigenciaDias) || vigenciaDias < 1 || vigenciaDias > 60) {
    throw new ErrorDeNegocio(400, 'La vigencia debe ser de 1 a 60 días.');
  }

  // La cotización y el cambio de etapa del prospecto van juntos: o se guardan los dos o ninguno
  const id = await transaccion(async (bd) => {
    const numero = await cotizacionRepository.siguienteNumero(bd);
    const nuevaId = await cotizacionRepository.crear(
      {
        idProspecto,
        idVehiculo,
        idUsuario: usuario.id,
        numero,
        vigenciaDias,
        precioLista,
        descuento,
        total: Math.round((precioLista - descuento) * 100) / 100,
      },
      bd,
    );
    // Criterio: al guardarla, el prospecto pasa a la etapa Cotizado
    await prospectoRepository.marcarCotizado(idProspecto, bd);
    return nuevaId;
  });

  return cotizacionRepository.buscarPorId(id);
}
