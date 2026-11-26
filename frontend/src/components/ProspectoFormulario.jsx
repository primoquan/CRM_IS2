// Formulario para registrar un prospecto (HU-07): cliente existente o nuevo, vehículo de interés,
// de dónde vino y fecha del próximo contacto.
import { useEffect, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { clientesApi } from '../api/clientes.js';
import { formatearQuetzales, hoyISO } from '../utils/formato.js';
import { CORREO_VALIDO } from '../utils/validaciones.js';

const FUENTES = ['Visita', 'Llamada', 'Redes sociales', 'Referido'];
const telefonoValido = (t) => /^[2-7]\d{7}$/.test(t.replace(/^\s*\+?502/, '').replace(/[\s-]/g, ''));

// Busca clientes mientras se escribe (300 ms después de la última tecla)
function BuscadorCliente({ seleccionado, alElegir, error }) {
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState([]);
  const textoBuscado = texto.trim();

  useEffect(() => {
    if (textoBuscado.length < 2) {
      setResultados([]);
      return undefined;
    }
    let vigente = true;
    const espera = setTimeout(() => {
      clientesApi
        .listar({ buscar: textoBuscado })
        .then((lista) => vigente && setResultados(lista.slice(0, 6)))
        .catch(() => vigente && setResultados([]));
    }, 300);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [textoBuscado]);

  if (seleccionado) {
    return (
      <div className="cliente-elegido">
        <span>
          <strong>{seleccionado.nombre}</strong>
          <span className="celda-secundaria">
            {seleccionado.telefono} · {seleccionado.correo}
          </span>
        </span>
        <button type="button" className="boton-texto" onClick={() => alElegir(null)}>
          Cambiar
        </button>
      </div>
    );
  }

  return (
    <div className="campo">
      <label htmlFor="prospecto-buscar-cliente">Buscar cliente</label>
      <input
        id="prospecto-buscar-cliente"
        type="search"
        autoComplete="off"
        placeholder="Nombre, teléfono, correo o DPI/NIT"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'error-prospecto-cliente' : 'ayuda-buscar-cliente'}
      />
      <p id="ayuda-buscar-cliente" className="ayuda" aria-live="polite">
        {textoBuscado.length < 2
          ? 'Escribe al menos 2 letras.'
          : resultados.length === 0
            ? 'No aparece. Regístralo en "Cliente nuevo".'
            : `${resultados.length} encontrados. Elige uno:`}
      </p>
      {resultados.length > 0 && (
        <ul className="resultados-cliente">
          {resultados.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => alElegir(c)}>
                <strong>{c.nombre}</strong>
                <span className="celda-secundaria">
                  {c.telefono} · {c.correo}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p id="error-prospecto-cliente" className="error-campo">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProspectoFormulario({ vehiculos, alGuardar, alCancelar }) {
  const [modoCliente, setModoCliente] = useState('existente'); // existente | nuevo
  const [cliente, setCliente] = useState(null);
  const [nuevo, setNuevo] = useState({ nombre: '', telefono: '', correo: '' });
  const [datos, setDatos] = useState({ idVehiculo: '', fuente: 'Visita', fecha: hoyISO(1) });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  function validar() {
    const e = {};
    if (modoCliente === 'existente' && !cliente) e.cliente = 'Busca y elige el cliente, o regístralo en "Cliente nuevo".';
    if (modoCliente === 'nuevo') {
      if (nuevo.nombre.trim().length < 3) e.nombre = 'Escribe el nombre del cliente.';
      if (!telefonoValido(nuevo.telefono)) e.telefono = 'Escribe un teléfono de 8 dígitos.';
      if (!CORREO_VALIDO.test(nuevo.correo.trim())) e.correo = 'Escribe un correo válido.';
    }
    if (!datos.idVehiculo) e.idVehiculo = 'Elige el vehículo que le interesa.';
    if (!datos.fecha || datos.fecha < hoyISO()) e.fecha = 'Elige una fecha de hoy en adelante.';
    return e;
  }

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setGuardando(true);
    setErrorServidor('');
    try {
      await alGuardar({
        ...(modoCliente === 'existente'
          ? { idCliente: cliente.id }
          : { clienteNuevo: { nombre: nuevo.nombre.trim(), telefono: nuevo.telefono.trim(), correo: nuevo.correo.trim() } }),
        idVehiculo: datos.idVehiculo,
        fuente: datos.fuente,
        fechaProximoContacto: datos.fecha,
      });
    } catch (error) {
      setErrorServidor(error.message);
      setGuardando(false);
    }
  }

  const error = (campo) =>
    errores[campo] && (
      <p id={`error-prospecto-${campo}`} className="error-campo">
        {errores[campo]}
      </p>
    );
  const marcar = (campo) => ({
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `error-prospecto-${campo}` : undefined,
  });

  return (
    <form onSubmit={enviar} noValidate>
      <fieldset className="selector-tipo">
        <legend>Cliente</legend>
        {[
          ['existente', 'Cliente existente'],
          ['nuevo', 'Cliente nuevo'],
        ].map(([valor, texto]) => (
          <label key={valor} className={modoCliente === valor ? 'seleccionado' : undefined}>
            <input type="radio" name="modoCliente" value={valor} checked={modoCliente === valor} onChange={() => setModoCliente(valor)} />
            {texto}
          </label>
        ))}
      </fieldset>

      {modoCliente === 'existente' ? (
        <BuscadorCliente seleccionado={cliente} alElegir={setCliente} error={errores.cliente} />
      ) : (
        <div className="grupo-cliente-nuevo">
          <p className="ayuda">Se registra como cliente Potencial al guardar el prospecto.</p>
          <div className="campo">
            <label htmlFor="prospecto-nombre">Nombre completo</label>
            <input id="prospecto-nombre" autoComplete="off" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} {...marcar('nombre')} />
            {error('nombre')}
          </div>
          <div className="campos-dobles">
            <div className="campo">
              <label htmlFor="prospecto-telefono">Teléfono</label>
              <input id="prospecto-telefono" type="tel" inputMode="tel" autoComplete="off" placeholder="5555-1234" value={nuevo.telefono} onChange={(e) => setNuevo({ ...nuevo, telefono: e.target.value })} {...marcar('telefono')} />
              {error('telefono')}
            </div>
            <div className="campo">
              <label htmlFor="prospecto-correo">Correo</label>
              <input id="prospecto-correo" type="email" inputMode="email" autoComplete="off" spellCheck={false} placeholder="cliente@correo.com" value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} {...marcar('correo')} />
              {error('correo')}
            </div>
          </div>
        </div>
      )}

      <div className="campo">
        <label htmlFor="prospecto-vehiculo">Vehículo de interés</label>
        <select id="prospecto-vehiculo" value={datos.idVehiculo} onChange={(e) => setDatos({ ...datos, idVehiculo: e.target.value })} {...marcar('idVehiculo')}>
          <option value="" disabled>
            Elige un vehículo
          </option>
          {vehiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.marca} {v.modelo} {v.anio} ({v.condicion}) · {formatearQuetzales(v.precio)}
              {v.estado === 'Reservado' ? ' · Reservado' : ''}
            </option>
          ))}
        </select>
        {error('idVehiculo')}
      </div>

      <fieldset className="selector-tipo">
        <legend>¿De dónde vino?</legend>
        {FUENTES.map((f) => (
          <label key={f} className={datos.fuente === f ? 'seleccionado' : undefined}>
            <input type="radio" name="fuente" value={f} checked={datos.fuente === f} onChange={() => setDatos({ ...datos, fuente: f })} />
            {f}
          </label>
        ))}
      </fieldset>

      <div className="campo campo-fecha">
        <label htmlFor="prospecto-fecha">Próximo contacto</label>
        <input id="prospecto-fecha" type="date" min={hoyISO()} value={datos.fecha} onChange={(e) => setDatos({ ...datos, fecha: e.target.value })} {...marcar('fecha')} />
        {error('fecha')}
      </div>

      <p className="mensaje-error" role="alert" hidden={!errorServidor}>
        <CircleAlert aria-hidden="true" size={18} />
        {errorServidor}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Registrar prospecto'}
        </button>
      </div>
    </form>
  );
}
