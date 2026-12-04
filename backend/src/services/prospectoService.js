// Reglas de los prospectos (HU-07 registrar, HU-08 asignar vendedor, HU-09 etapas y seguimiento).
import { transaccion } from '../config/db.js';
import * as clienteRepository from '../repositories/clienteRepository.js';
import * as prospectoRepository from '../repositories/prospectoRepository.js';
import * as vehiculoRepository from '../repositories/vehiculoRepository.js';
import * as usuarioRepository from '../repositories/usuarioRepository.js';
import { revisarDuplicado, validarDatos } from './clienteService.js';
import { ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

export const FUENTES = ['Visita', 'Llamada', 'Redes sociales', 'Referido'];

// HU-09: etapas del prospecto (Entregable 5)
export const ETAPAS = ['Nuevo', 'Contactado', 'Cotizado', 'En negociación', 'Ganado', 'Perdido'];

// Fecha de hoy en Guatemala (YYYY-MM-DD), para no depender de la zona horaria del servidor
function hoyEnGuatemala() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(new Date());
}

export function listar(usuario) {
  // El Vendedor solo ve sus prospectos; el Gerente Comercial ve todos (Entregable 7)
  const idAsignado = usuario.rol === 'Vendedor' ? usuario.id : null;
  return prospectoRepository.listar({ idAsignado });
}

export function listarVehiculosDisponibles() {
  return vehiculoRepository.listarNoVendidos();
}

export async function registrar(datos, usuario) {
  const fuente = String(datos.fuente ?? '');
  if (!FUENTES.includes(fuente)) {
    throw new ErrorDeNegocio(400, 'Elige de dónde vino: visita, llamada, redes sociales o referido.');
  }

  const fecha = String(datos.fechaProximoContacto ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha))) {
    throw new ErrorDeNegocio(400, 'Elige la fecha del próximo contacto.');
  }
  if (fecha < hoyEnGuatemala()) {
    throw new ErrorDeNegocio(400, 'La fecha del próximo contacto no puede ser anterior a hoy.');
  }

  const idVehiculo = String(datos.idVehiculo ?? '');
  const vehiculo = UUID_VALIDO.test(idVehiculo) ? await vehiculoRepository.buscarPorId(idVehiculo) : null;
  if (!vehiculo) {
    throw new ErrorDeNegocio(400, 'Elige el vehículo que le interesa.');
  }
  if (vehiculo.estado === 'Vendido') {
    throw new ErrorDeNegocio(400, `El ${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} ya se vendió. Elige otro vehículo.`);
  }

  // Criterio: si lo registra un vendedor, queda asignado a él.
  // Si lo registra el Gerente, queda sin asignar hasta que lo asigne (HU-08).
  const idAsignado = usuario.rol === 'Vendedor' ? usuario.id : null;

  // Cliente existente o nuevo. Si es nuevo, se crea junto con el prospecto en una sola
  // transacción: si algo falla, no queda un cliente suelto sin prospecto.
  const id = await transaccion(async (bd) => {
    let idCliente;
    if (datos.clienteNuevo) {
      // Criterio: si la persona no existe como cliente, se registra en ese momento como Potencial
      const limpios = validarDatos(datos.clienteNuevo);
      try {
        await revisarDuplicado(limpios, null, bd);
      } catch (error) {
        if (error.status === 409) {
          throw new ErrorDeNegocio(409, `${error.message} Búscalo en "Cliente existente".`);
        }
        throw error;
      }
      idCliente = await clienteRepository.crear({ ...limpios, idUsuarioCreador: usuario.id }, bd);
    } else {
      idCliente = String(datos.idCliente ?? '');
      if (!UUID_VALIDO.test(idCliente) || !(await clienteRepository.buscarPorId(idCliente, bd))) {
        throw new ErrorDeNegocio(400, 'Elige el cliente o registra uno nuevo.');
      }
    }

    // Criterio: el prospecto inicia en la etapa Nuevo (valor por defecto de la tabla)
    return prospectoRepository.crear(
      { idCliente, idVehiculo, fuente, fechaProximoContacto: fecha, idAsignado, idCreador: usuario.id },
      bd,
    );
  });

  return prospectoRepository.buscarPorId(id);
}

export function listarVendedores() {
  return usuarioRepository.listarVendedoresActivos();
}

// HU-08: el Gerente Comercial asigna o cambia el vendedor de un prospecto
export async function asignarVendedor(idProspecto, idVendedor, usuario) {
  const prospecto = UUID_VALIDO.test(String(idProspecto)) ? await prospectoRepository.buscarPorId(idProspecto) : null;
  if (!prospecto) {
    throw new ErrorDeNegocio(404, 'No encontramos ese prospecto.');
  }

  // Criterio: solo puede asignar usuarios activos con rol Vendedor
  const vendedor = UUID_VALIDO.test(String(idVendedor)) ? await usuarioRepository.buscarPorId(idVendedor) : null;
  if (!vendedor || vendedor.rol !== 'Vendedor' || !vendedor.activo) {
    throw new ErrorDeNegocio(400, 'Elige un vendedor activo.');
  }
  if (prospecto.id_asignado === vendedor.id_usuario) {
    throw new ErrorDeNegocio(400, `El prospecto ya está asignado a ${vendedor.nombre}.`);
  }

  // Criterio: se guarda quién hizo el cambio y cuándo
  await prospectoRepository.asignar(idProspecto, vendedor.id_usuario, usuario.id);
  return prospectoRepository.buscarPorId(idProspecto);
}

// HU-09: cambiar la etapa del prospecto y la fecha del próximo contacto
export async function actualizarSeguimiento(idProspecto, datos, usuario) {
  const prospecto = UUID_VALIDO.test(String(idProspecto)) ? await prospectoRepository.buscarPorId(idProspecto) : null;
  // Un vendedor solo puede tocar sus prospectos; para él, los demás "no existen"
  if (!prospecto || (usuario.rol === 'Vendedor' && prospecto.id_asignado !== usuario.id)) {
    throw new ErrorDeNegocio(404, 'No encontramos ese prospecto.');
  }

  const etapa = String(datos.etapa ?? '');
  if (!ETAPAS.includes(etapa)) {
    throw new ErrorDeNegocio(400, 'Elige una etapa válida.');
  }
  // Ganado se marca al convertir una cotización en venta (HU-13), para que siempre haya una venta detrás
  if (prospecto.etapa === 'Ganado') {
    throw new ErrorDeNegocio(400, 'Este prospecto ya se ganó: su venta está registrada y no se puede cambiar de etapa.');
  }
  if (etapa === 'Ganado') {
    throw new ErrorDeNegocio(400, 'Un prospecto se marca como Ganado al convertir su cotización en venta.');
  }

  // Criterio: al marcar Perdido pide el motivo
  let motivoPerdida = null;
  let fechaProximoContacto = null;
  if (etapa === 'Perdido') {
    motivoPerdida = String(datos.motivoPerdida ?? '').trim();
    if (motivoPerdida.length < 5 || motivoPerdida.length > 500) {
      throw new ErrorDeNegocio(400, 'Escribe por qué se perdió el prospecto (de 5 a 500 caracteres).');
    }
  } else {
    // Si sigue abierto, necesita la fecha del próximo contacto
    fechaProximoContacto = String(datos.fechaProximoContacto ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaProximoContacto) || Number.isNaN(Date.parse(fechaProximoContacto))) {
      throw new ErrorDeNegocio(400, 'Elige la fecha del próximo contacto.');
    }
    if (fechaProximoContacto < hoyEnGuatemala()) {
      throw new ErrorDeNegocio(400, 'La fecha del próximo contacto no puede ser anterior a hoy.');
    }
  }

  await prospectoRepository.actualizarSeguimiento(idProspecto, { etapa, fechaProximoContacto, motivoPerdida });
  return prospectoRepository.buscarPorId(idProspecto);
}
