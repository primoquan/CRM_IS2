// Asignar o cambiar el vendedor de un prospecto (HU-08). Solo lo usa el Gerente Comercial.
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { formatearFechaHora } from '../utils/formato.js';

export default function AsignarVendedor({ prospecto, vendedores, alGuardar, alCancelar }) {
  // Solo se ofrecen los vendedores activos; el que ya lo tiene no aparece
  const opciones = vendedores.filter((v) => v.id !== prospecto.id_asignado);
  const [idVendedor, setIdVendedor] = useState(opciones.length === 1 ? opciones[0].id : '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (!idVendedor) {
      setError('Elige el vendedor que va a atender este prospecto.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await alGuardar(idVendedor);
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <dl className="resumen-prospecto">
        <div>
          <dt>Cliente</dt>
          <dd>{prospecto.cliente}</dd>
        </div>
        <div>
          <dt>Vehículo de interés</dt>
          <dd>{prospecto.vehiculo}</dd>
        </div>
        <div>
          <dt>Vendedor actual</dt>
          <dd>
            {prospecto.asignado ?? 'Sin asignar'}
            {prospecto.asignado_por && (
              <span className="celda-secundaria">
                Asignado por {prospecto.asignado_por}, {formatearFechaHora(prospecto.asignado_en)}
              </span>
            )}
          </dd>
        </div>
      </dl>

      {opciones.length === 0 ? (
        <p className="vacio">No hay otro vendedor activo. Crea o activa uno en Usuarios.</p>
      ) : (
        <div className="campo">
          <label htmlFor="asignar-vendedor">{prospecto.asignado ? 'Cambiar a' : 'Asignar a'}</label>
          <select
            id="asignar-vendedor"
            value={idVendedor}
            onChange={(e) => setIdVendedor(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby="ayuda-asignar"
          >
            <option value="" disabled>
              Elige un vendedor
            </option>
            {opciones.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nombre}
              </option>
            ))}
          </select>
          <p id="ayuda-asignar" className="ayuda">
            Solo aparecen los usuarios activos con rol Vendedor. El prospecto pasa a su lista.
          </p>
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
        <button type="submit" className="boton-principal" disabled={guardando || opciones.length === 0}>
          {guardando ? 'Guardando…' : prospecto.asignado ? 'Cambiar vendedor' : 'Asignar vendedor'}
        </button>
      </div>
    </form>
  );
}
