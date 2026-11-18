// Reglas de las cotizaciones (HU-12 generar; HU-13 seguimiento y conversión a venta).
import { transaccion } from '../config/db.js';
import * as cotizacionRepository from '../repositories/cotizacionRepository.js';
import * as prospectoRepository from '../repositories/prospectoRepository.js';
import * as vehiculoRepository from '../repositories/vehiculoRepository.js';
import * as ventaRepository from '../repositories/ventaRepository.js';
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

// HU-13: seguimiento de la cotización. El vendedor la marca como Aceptada o Rechazada
// (Vencida se calcula sola cuando pasa la vigencia, pero también se puede marcar).
const ESTADOS_MANUALES = ['Aceptada', 'Rechazada', 'Vencida'];
export const FORMAS_PAGO = ['Contado', 'Financiado'];

export async function cambiarEstado(idCotizacion, estado, usuario) {
  const cotizacion = await obtener(idCotizacion, usuario);
  if (cotizacion.id_vendedor !== usuario.id) {
    throw new ErrorDeNegocio(404, 'No encontramos esa cotización.');
  }
  if (!ESTADOS_MANUALES.includes(estado)) {
    throw new ErrorDeNegocio(400, 'Elige el estado: aceptada, rechazada o vencida.');
  }
  if (cotizacion.id_venta) {
    throw new ErrorDeNegocio(400, 'Esta cotización ya se convirtió en venta y no cambia de estado.');
  }
  if (cotizacion.estado === estado) {
    throw new ErrorDeNegocio(400, `La cotización ya está ${estado}.`);
  }
  // Una cotización vencida no se puede aceptar: hay que generar una nueva con precio actualizado
  if (estado === 'Aceptada' && cotizacion.estado === 'Vencida') {
    throw new ErrorDeNegocio(400, 'La cotización ya venció. Genera una nueva para el cliente.');
  }

  await transaccion(async (bd) => {
    await cotizacionRepository.cambiarEstado(idCotizacion, estado, bd);
    // Si el cliente la acepta, el prospecto avanza a En negociación
    if (estado === 'Aceptada') {
      await bd.query(
        `UPDATE prospecto SET etapa = 'En negociación' WHERE id_prospecto = $1 AND etapa IN ('Nuevo', 'Contactado', 'Cotizado')`,
        [cotizacion.id_prospecto],
      );
    }
  });
  return cotizacionRepository.buscarPorId(idCotizacion);
}

// HU-13: convertir en venta. Los 4 cambios van en UNA transacción: o pasan todos o ninguno.
export async function convertirEnVenta(idCotizacion, datos, usuario) {
  if (!UUID_VALIDO.test(String(idCotizacion))) {
    throw new ErrorDeNegocio(404, 'No encontramos esa cotización.');
  }
  const formaPago = String(datos.formaPago ?? '');
  if (!FORMAS_PAGO.includes(formaPago)) {
    throw new ErrorDeNegocio(400, 'Elige la forma de pago: contado o financiado.');
  }

  try {
    await transaccion(async (bd) => {
      const cotizacion = await cotizacionRepository.bloquearParaVenta(idCotizacion, bd);
      if (!cotizacion || cotizacion.id_usuario !== usuario.id) {
        throw new ErrorDeNegocio(404, 'No encontramos esa cotización.');
      }
      // Criterio: una cotización vencida o rechazada no se puede convertir en venta
      if (cotizacion.estado === 'Rechazada') {
        throw new ErrorDeNegocio(400, 'La cotización fue rechazada y no se puede convertir en venta.');
      }
      if (cotizacion.estado === 'Vencida' || (cotizacion.estado === 'Enviada' && cotizacion.vencida)) {
        throw new ErrorDeNegocio(400, 'La cotización ya venció. Genera una nueva para el cliente.');
      }
      if (cotizacion.estado !== 'Aceptada') {
        throw new ErrorDeNegocio(400, 'Primero marca la cotización como Aceptada por el cliente.');
      }

      // Criterio: un vehículo no se puede vender dos veces
      const vehiculo = await ventaRepository.bloquearVehiculo(cotizacion.id_vehiculo, bd);
      if (vehiculo.estado === 'Vendido') {
        throw new ErrorDeNegocio(409, `El ${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} ya se vendió.`);
      }

      await ventaRepository.crear(
        {
          idCotizacion,
          idCliente: cotizacion.id_cliente,
          idUsuario: usuario.id,
          idVehiculo: cotizacion.id_vehiculo,
          montoFinal: cotizacion.total,
          formaPago,
        },
        bd,
      );
      await ventaRepository.marcarVehiculoVendido(cotizacion.id_vehiculo, bd);
      await ventaRepository.marcarProspectoGanado(cotizacion.id_prospecto, bd);
      await ventaRepository.marcarClienteActivo(cotizacion.id_cliente, bd);
    });
  } catch (error) {
    // Respaldo de la base de datos: UNIQUE en venta.id_vehiculo y venta.id_cotizacion
    if (error.code === '23505') {
      throw new ErrorDeNegocio(409, 'Este vehículo o esta cotización ya tienen una venta registrada.');
    }
    throw error;
  }

  return cotizacionRepository.buscarPorId(idCotizacion);
}
