// Reglas del catálogo de vehículos (HU-10).
import * as vehiculoRepository from '../repositories/vehiculoRepository.js';
import { ErrorDeNegocio, UUID_VALIDO } from '../utils/validaciones.js';

export const ESTADOS = ['Disponible', 'Reservado', 'Vendido'];
export const CONDICIONES = ['Nuevo', 'Usado'];
export const TRANSMISIONES = ['Manual', 'Automática'];
export const COMBUSTIBLES = ['Gasolina', 'Diésel', 'Híbrido', 'Eléctrico'];
const ANIO_MINIMO = 1990;

function texto(valor, campo, maximo = 50) {
  const limpio = String(valor ?? '').trim();
  if (limpio.length < 1 || limpio.length > maximo) {
    throw new ErrorDeNegocio(400, `Escribe ${campo}.`);
  }
  return limpio;
}

function elegir(valor, opciones, mensaje) {
  if (!opciones.includes(valor)) throw new ErrorDeNegocio(400, mensaje);
  return valor;
}

// Criterio: no permite precios negativos ni años fuera de rango
function validar(datos) {
  const anioMaximo = new Date().getFullYear() + 1; // los modelos del año siguiente salen antes
  const anio = Number(datos.anio);
  if (!Number.isInteger(anio) || anio < ANIO_MINIMO || anio > anioMaximo) {
    throw new ErrorDeNegocio(400, `El año debe estar entre ${ANIO_MINIMO} y ${anioMaximo}.`);
  }
  const precio = Number(datos.precio);
  if (!Number.isFinite(precio) || precio <= 0 || precio > 10000000) {
    throw new ErrorDeNegocio(400, 'El precio debe ser mayor que cero.');
  }
  const kilometraje = Number(datos.kilometraje ?? 0);
  if (!Number.isInteger(kilometraje) || kilometraje < 0 || kilometraje > 2000000) {
    throw new ErrorDeNegocio(400, 'El kilometraje debe ser un número entero, cero o mayor.');
  }
  const condicion = elegir(datos.condicion, CONDICIONES, 'Elige la condición: nuevo o usado.');

  return {
    marca: texto(datos.marca, 'la marca'),
    modelo: texto(datos.modelo, 'el modelo'),
    anio,
    condicion,
    color: texto(datos.color, 'el color', 30),
    precio: Math.round(precio * 100) / 100,
    kilometraje,
    transmision: elegir(datos.transmision, TRANSMISIONES, 'Elige la transmisión: manual o automática.'),
    combustible: elegir(datos.combustible, COMBUSTIBLES, 'Elige el combustible.'),
  };
}

// Convierte un texto de la URL en número; vacío o inválido = sin filtro
function numeroOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 ? numero : null;
}

// HU-11: filtros por marca, condición, rango de precio y estado. Un filtro inválido se ignora.
export function listar({ estado, marca, condicion, precioMin, precioMax } = {}) {
  const marcaLimpia = String(marca ?? '').trim().slice(0, 50);
  return vehiculoRepository.listar({
    estado: ESTADOS.includes(estado) ? estado : null,
    marca: marcaLimpia || null,
    condicion: CONDICIONES.includes(condicion) ? condicion : null,
    precioMin: numeroOpcional(precioMin),
    precioMax: numeroOpcional(precioMax),
  });
}

export function inventario() {
  return vehiculoRepository.inventario();
}

// HU-11: para cotizar solo se ofrecen vehículos Disponibles (un Vendido nunca aparece)
export function listarParaCotizar() {
  return vehiculoRepository.listar({ estado: 'Disponible' });
}

export async function registrar(datos) {
  const id = await vehiculoRepository.crear(validar(datos));
  return vehiculoRepository.buscarPorId(id);
}

export async function actualizar(idVehiculo, datos) {
  const actual = UUID_VALIDO.test(String(idVehiculo)) ? await vehiculoRepository.buscarPorId(idVehiculo) : null;
  if (!actual) throw new ErrorDeNegocio(404, 'No encontramos ese vehículo.');
  // Un vehículo vendido ya forma parte de una venta: sus datos no se cambian
  if (actual.estado === 'Vendido') {
    throw new ErrorDeNegocio(400, 'Este vehículo ya se vendió y sus datos no se pueden cambiar.');
  }
  await vehiculoRepository.actualizar(idVehiculo, validar(datos));
  return vehiculoRepository.buscarPorId(idVehiculo);
}
