// HU-13: confirma la venta. Muestra lo que va a cambiar y pide la forma de pago.
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { cotizacionesApi } from '../api/cotizaciones.js';
import { formatearQuetzales } from '../utils/formato.js';

const FORMAS_PAGO = ['Contado', 'Financiado'];

export default function ConvertirVenta({ cotizacion, alVender, alCancelar }) {
  const [formaPago, setFormaPago] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const vehiculo = `${cotizacion.marca} ${cotizacion.modelo} ${cotizacion.anio}`;

  async function enviar(evento) {
    evento.preventDefault();
    if (guardando) return;
    if (!formaPago) {
      setError('Elige la forma de pago.');
      return;
    }
    setGuardando(true);
    try {
      alVender(await cotizacionesApi.convertirEnVenta(cotizacion.id, formaPago));
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate aria-busy={guardando}>
      <p className="nota resumen-seguimiento">
        <strong>{cotizacion.cliente}</strong> · {vehiculo} · {formatearQuetzales(cotizacion.total)}
      </p>

      <fieldset className="selector-tipo">
        <legend>Forma de pago</legend>
        {FORMAS_PAGO.map((valor) => (
          <label key={valor} className={formaPago === valor ? 'seleccionado' : undefined}>
            <input
              type="radio"
              name="forma-pago"
              value={valor}
              checked={formaPago === valor}
              onChange={() => {
                setFormaPago(valor);
                setError('');
              }}
            />
            {valor}
          </label>
        ))}
      </fieldset>

      <div className="cambios-venta">
        <p>Al registrar la venta:</p>
        <ul>
          <li>El {vehiculo} pasa a Vendido y sale de las cotizaciones.</li>
          <li>El prospecto de {cotizacion.cliente} queda Ganado.</li>
          <li>{cotizacion.cliente} pasa a cliente Activo.</li>
        </ul>
        <p className="nota">No se puede deshacer.</p>
      </div>

      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal">
          {guardando ? 'Registrando…' : 'Registrar venta'}
        </button>
      </div>
    </form>
  );
}
