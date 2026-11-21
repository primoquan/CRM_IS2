// Cambiar la etapa de un prospecto y la fecha del próximo contacto (HU-09).
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { hoyISO } from '../utils/formato.js';

// Ganado no se elige aquí: se marca al convertir la cotización en venta (HU-13)
const ETAPAS = ['Nuevo', 'Contactado', 'Cotizado', 'En negociación', 'Perdido'];

export default function SeguimientoProspecto({ prospecto, alGuardar, alCancelar }) {
  const fechaActual = String(prospecto.fecha_proximo_contacto ?? '').slice(0, 10);
  const [etapa, setEtapa] = useState(prospecto.etapa);
  const [fecha, setFecha] = useState(fechaActual && fechaActual >= hoyISO() ? fechaActual : hoyISO(1));
  const [motivo, setMotivo] = useState(prospecto.motivo_perdida ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const esPerdido = etapa === 'Perdido';

  async function enviar(evento) {
    evento.preventDefault();
    // Criterio: al marcar Perdido pide el motivo
    if (esPerdido && motivo.trim().length < 5) {
      setError('Escribe por qué se perdió el prospecto.');
      document.getElementById('seguimiento-motivo')?.focus();
      return;
    }
    if (!esPerdido && (!fecha || fecha < hoyISO())) {
      setError('Elige la fecha del próximo contacto, de hoy en adelante.');
      document.getElementById('seguimiento-fecha')?.focus();
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await alGuardar(esPerdido ? { etapa, motivoPerdida: motivo.trim() } : { etapa, fechaProximoContacto: fecha });
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <p className="nota resumen-seguimiento">
        <strong>{prospecto.cliente}</strong> · {prospecto.vehiculo}
      </p>

      <fieldset className="selector-tipo">
        <legend>Etapa</legend>
        {ETAPAS.map((valor) => (
          <label key={valor} className={etapa === valor ? 'seleccionado' : undefined}>
            <input type="radio" name="etapa" value={valor} checked={etapa === valor} onChange={() => {
                setEtapa(valor);
                setError('');
              }} />
            {valor}
          </label>
        ))}
      </fieldset>
      <p className="ayuda ayuda-etapa">Ganado se marca solo al convertir la cotización en venta.</p>

      {esPerdido ? (
        <div className="campo">
          <label htmlFor="seguimiento-motivo">¿Por qué se perdió?</label>
          <textarea
            id="seguimiento-motivo"
            rows={3}
            maxLength={500}
            placeholder="Ej.: Compró en otra agencia por precio."
            value={motivo}
            onChange={(e) => {
              setMotivo(e.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
          />
        </div>
      ) : (
        <div className="campo campo-fecha">
          <label htmlFor="seguimiento-fecha">Próximo contacto</label>
          <input id="seguimiento-fecha" type="date" min={hoyISO()} value={fecha} onChange={(e) => {
              setFecha(e.target.value);
              setError('');
            }} aria-invalid={Boolean(error)} />
        </div>
      )}

      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className={esPerdido ? 'boton-peligro' : 'boton-principal'} disabled={guardando}>
          {guardando ? 'Guardando…' : esPerdido ? 'Marcar como perdido' : 'Guardar seguimiento'}
        </button>
      </div>
    </form>
  );
}
