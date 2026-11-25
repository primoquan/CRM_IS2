// Formulario para generar una cotización (HU-12): prospecto, vehículo disponible, descuento y vigencia.
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { formatearQuetzales } from '../utils/formato.js';

export default function CotizacionFormulario({ prospectos, vehiculos, idProspectoInicial, alGuardar, alCancelar }) {
  const inicial = prospectos.find((p) => p.id === idProspectoInicial);
  // Si el vehículo de interés del prospecto está disponible, se propone de una vez
  const vehiculoDeInteres = (p) => (vehiculos.some((v) => v.id === p?.id_vehiculo) ? p.id_vehiculo : '');
  const [idProspecto, setIdProspecto] = useState(inicial?.id ?? '');
  const [idVehiculo, setIdVehiculo] = useState(vehiculoDeInteres(inicial));
  const [descuento, setDescuento] = useState('0');
  const [vigencia, setVigencia] = useState('15');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const vehiculo = vehiculos.find((v) => v.id === idVehiculo);
  const precio = vehiculo ? Number(vehiculo.precio) : 0;
  const montoDescuento = Number(descuento) || 0;
  const total = Math.max(precio - montoDescuento, 0);

  function elegirProspecto(id) {
    setIdProspecto(id);
    setIdVehiculo(vehiculoDeInteres(prospectos.find((p) => p.id === id)));
    setError('');
  }

  async function enviar(evento) {
    evento.preventDefault();
    let mensaje = '';
    if (!idProspecto) mensaje = 'Elige el prospecto.';
    else if (!idVehiculo) mensaje = 'Elige el vehículo a cotizar.';
    else if (montoDescuento < 0) mensaje = 'El descuento no puede ser negativo.';
    else if (montoDescuento >= precio) mensaje = 'El descuento debe ser menor que el precio.';
    else if (!(Number(vigencia) >= 1 && Number(vigencia) <= 60)) mensaje = 'La vigencia debe ser de 1 a 60 días.';
    if (mensaje) {
      setError(mensaje);
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await alGuardar({ idProspecto, idVehiculo, descuento: montoDescuento, vigenciaDias: Number(vigencia) });
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  if (prospectos.length === 0) {
    return (
      <div className="vacio">
        <p>No tienes prospectos abiertos para cotizar. Registra uno en Prospectos.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className="campo">
        <label htmlFor="cotizacion-prospecto">Prospecto</label>
        <select id="cotizacion-prospecto" value={idProspecto} onChange={(e) => elegirProspecto(e.target.value)}>
          <option value="" disabled>
            Elige el prospecto
          </option>
          {prospectos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.cliente} · {p.etapa}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="cotizacion-vehiculo">Vehículo</label>
        <select id="cotizacion-vehiculo" value={idVehiculo} onChange={(e) => setIdVehiculo(e.target.value)} aria-describedby="ayuda-vehiculo-cotizacion">
          <option value="" disabled>
            Elige un vehículo disponible
          </option>
          {vehiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.marca} {v.modelo} {v.anio} ({v.condicion}) · {formatearQuetzales(v.precio)}
            </option>
          ))}
        </select>
        <p id="ayuda-vehiculo-cotizacion" className="ayuda">
          Solo aparecen vehículos Disponibles. El precio sale del catálogo.
        </p>
      </div>

      <div className="campos-dobles">
        <div className="campo">
          <label htmlFor="cotizacion-descuento">Descuento (Q)</label>
          <input id="cotizacion-descuento" type="number" inputMode="decimal" min="0" step="500" value={descuento} onChange={(e) => setDescuento(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="cotizacion-vigencia">Vigencia (días)</label>
          <input id="cotizacion-vigencia" type="number" inputMode="numeric" min="1" max="60" value={vigencia} onChange={(e) => setVigencia(e.target.value)} />
        </div>
      </div>

      <dl className="resumen-total" aria-live="polite">
        <div>
          <dt>Precio de lista</dt>
          <dd>{formatearQuetzales(precio)}</dd>
        </div>
        <div>
          <dt>Descuento</dt>
          <dd>− {formatearQuetzales(montoDescuento)}</dd>
        </div>
        <div className="resumen-total-final">
          <dt>Total</dt>
          <dd>{formatearQuetzales(total)}</dd>
        </div>
      </dl>

      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal" disabled={guardando}>
          {guardando ? 'Generando…' : 'Generar cotización'}
        </button>
      </div>
    </form>
  );
}
