// HU-13: panel del vendedor para dar seguimiento a su cotización (no se imprime).
import { useState } from 'react';
import { BadgeCheck, CircleAlert } from 'lucide-react';
import { cotizacionesApi } from '../api/cotizaciones.js';
import { formatearFechaHora, formatearQuetzales } from '../utils/formato.js';
import Dialogo from './Dialogo.jsx';
import ConvertirVenta from './ConvertirVenta.jsx';

export default function SeguimientoCotizacion({ cotizacion, esDueno, alCambiar }) {
  const [vendiendo, setVendiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  // Ya es venta: solo se muestra el resumen
  if (cotizacion.id_venta) {
    return (
      <div className="panel-venta no-imprimir" role="status">
        <BadgeCheck aria-hidden="true" size={22} />
        <div>
          <p className="panel-venta-titulo">Vendido el {formatearFechaHora(cotizacion.fecha_venta)}</p>
          <p>
            {formatearQuetzales(cotizacion.monto_final)} · {cotizacion.forma_pago} · El prospecto quedó {cotizacion.etapa_prospecto}.
          </p>
        </div>
      </div>
    );
  }

  if (!esDueno) return null;

  async function cambiar(estado) {
    if (guardando) return;
    setGuardando(true);
    setError('');
    try {
      const actualizada = await cotizacionesApi.cambiarEstado(cotizacion.id, estado);
      setAviso(estado === 'Aceptada' ? 'Marcada como aceptada. Ya la puedes convertir en venta.' : `Marcada como ${estado.toLowerCase()}.`);
      alCambiar(actualizada);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  const { estado } = cotizacion;

  return (
    <div className="panel-seguimiento no-imprimir" aria-busy={guardando}>
      <h2>Seguimiento</h2>

      {estado === 'Enviada' && (
        <>
          <p>¿Qué respondió el cliente?</p>
          <div className="panel-botones">
            <button type="button" className="boton-principal" onClick={() => cambiar('Aceptada')}>
              Aceptó la cotización
            </button>
            <button type="button" className="boton-secundario" onClick={() => cambiar('Rechazada')}>
              La rechazó
            </button>
          </div>
        </>
      )}

      {estado === 'Aceptada' && (
        <>
          <p>El cliente aceptó. Registra la venta cuando cierre el trato.</p>
          <div className="panel-botones">
            <button type="button" className="boton-principal" onClick={() => setVendiendo(true)}>
              Convertir en venta
            </button>
            <button type="button" className="boton-texto" onClick={() => cambiar('Rechazada')}>
              Al final la rechazó
            </button>
          </div>
        </>
      )}

      {(estado === 'Rechazada' || estado === 'Vencida') && (
        <p>
          {estado === 'Vencida' ? 'La cotización venció' : 'El cliente rechazó la cotización'} y no se puede convertir en venta. Si
          sigue interesado, genera una nueva desde Prospectos.
        </p>
      )}

      {aviso && !error && (
        <p className="aviso-exito" role="status">
          {aviso}
        </p>
      )}
      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      <Dialogo abierto={vendiendo} titulo="Convertir en venta" alCerrar={() => setVendiendo(false)}>
        <ConvertirVenta
          cotizacion={cotizacion}
          alCancelar={() => setVendiendo(false)}
          alVender={(vendida) => {
            setVendiendo(false);
            setAviso('');
            alCambiar(vendida);
          }}
        />
      </Dialogo>
    </div>
  );
}
