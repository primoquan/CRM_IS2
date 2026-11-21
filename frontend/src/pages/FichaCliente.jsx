// Ficha del cliente con su historial de interacciones (HU-05) y su clasificación (HU-06).
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CircleAlert, Mail, MessageCircle, Phone, Store } from 'lucide-react';
import { clientesApi } from '../api/clientes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CLASIFICACIONES, ROLES } from '../config/menu.js';
import { formatearFecha, formatearFechaHora } from '../utils/formato.js';

// Según el diseño de APIs (Entregable 7), registran interacciones el Vendedor y el Gerente Comercial
const PUEDEN_REGISTRAR = [ROLES.VENDEDOR, ROLES.GERENTE];

const TIPOS = [
  { valor: 'Llamada', icono: Phone },
  { valor: 'Visita', icono: Store },
  { valor: 'Correo', icono: Mail },
  { valor: 'WhatsApp', icono: MessageCircle },
];
const ICONO_POR_TIPO = Object.fromEntries(TIPOS.map((t) => [t.valor, t.icono]));

// HU-06: el Gerente Comercial cambia la clasificación con un clic
function SelectorClasificacion({ cliente, alCambiar }) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function cambiar(nueva) {
    if (guardando || nueva === cliente.clasificacion) return;
    setGuardando(true);
    setError('');
    try {
      alCambiar(await clientesApi.cambiarClasificacion(cliente.id, nueva));
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="bloque-clasificacion">
      <fieldset className="selector-tipo" aria-busy={guardando}>
        <legend>Clasificación del cliente</legend>
        {CLASIFICACIONES.map((valor) => (
          <label key={valor} className={cliente.clasificacion === valor ? 'seleccionado' : undefined}>
            <input
              type="radio"
              name="clasificacion"
              value={valor}
              checked={cliente.clasificacion === valor}
              onChange={() => cambiar(valor)}
            />
            {valor}
          </label>
        ))}
      </fieldset>
      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>
    </div>
  );
}

function NuevaInteraccion({ idCliente, alRegistrar }) {
  const [tipo, setTipo] = useState('Llamada');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (descripcion.trim().length < 5) {
      setError('Describe qué se habló con el cliente.');
      document.getElementById('interaccion-descripcion')?.focus();
      return;
    }
    setGuardando(true);
    setError('');
    try {
      const nueva = await clientesApi.registrarInteraccion(idCliente, { tipo, descripcion: descripcion.trim() });
      alRegistrar(nueva);
      setDescripcion('');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="tarjeta nueva-interaccion" onSubmit={enviar} noValidate>
      <fieldset className="selector-tipo">
        <legend>Tipo de contacto</legend>
        {TIPOS.map(({ valor, icono: Icono }) => (
          <label key={valor} className={tipo === valor ? 'seleccionado' : undefined}>
            <input type="radio" name="tipo" value={valor} checked={tipo === valor} onChange={() => setTipo(valor)} />
            <Icono aria-hidden="true" size={18} />
            {valor}
          </label>
        ))}
      </fieldset>

      <div className="campo">
        <label htmlFor="interaccion-descripcion">Qué se habló</label>
        <textarea
          id="interaccion-descripcion"
          rows={3}
          maxLength={1000}
          placeholder="Ej.: Preguntó por el financiamiento del Corolla; quedó de llamar el viernes."
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'error-interaccion ayuda-interaccion' : 'ayuda-interaccion'}
        />
        <p id="ayuda-interaccion" className="ayuda">
          Se guarda con la fecha y hora de ahora y tu nombre. Después no se puede editar ni borrar.
        </p>
      </div>

      <p id="error-interaccion" className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      <button type="submit" className="boton-principal" disabled={guardando}>
        {guardando ? 'Guardando…' : 'Agregar al historial'}
      </button>
    </form>
  );
}

export default function FichaCliente() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const [cliente, setCliente] = useState(null);
  const [interacciones, setInteracciones] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | no-existe | error
  const [aviso, setAviso] = useState('');
  const [avisoHistorial, setAvisoHistorial] = useState('');
  const puedeRegistrar = PUEDEN_REGISTRAR.includes(usuario.rol);
  const puedeClasificar = usuario.rol === ROLES.GERENTE;

  const cargar = useCallback(async () => {
    setEstado('cargando');
    try {
      const [datos, historial] = await Promise.all([clientesApi.obtener(id), clientesApi.interacciones(id)]);
      setCliente(datos);
      setInteracciones(historial);
      setEstado('listo');
    } catch (error) {
      setEstado(error.message.startsWith('No encontramos') ? 'no-existe' : 'error');
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function agregar(nueva) {
    // La nueva va primero: el historial se muestra de la más reciente a la más antigua
    setInteracciones((lista) => [nueva, ...lista]);
    setAvisoHistorial(`${nueva.tipo} agregada al historial.`);
  }

  return (
    <section className="pagina">
      <Link to="/clientes" className="enlace-volver">
        <ArrowLeft aria-hidden="true" size={18} />
        Volver a clientes
      </Link>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando ficha del cliente…</p>}

      {estado === 'no-existe' && (
        <div className="vacio">
          <p>Este cliente no existe o el enlace está incompleto. Búscalo desde la lista de clientes.</p>
        </div>
      )}

      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar la ficha. Revisa que el backend esté corriendo.</p>
          <button type="button" className="boton-secundario" onClick={cargar}>
            Intentar otra vez
          </button>
        </div>
      )}

      {estado === 'listo' && (
        <>
          <div className="encabezado-ficha">
            <h1>{cliente.nombre}</h1>
            <span className="clasificacion">{cliente.clasificacion}</span>
          </div>

          {puedeClasificar && (
            <SelectorClasificacion
              cliente={cliente}
              alCambiar={(actualizado) => {
                setCliente(actualizado);
                setAviso(`Clasificación cambiada a ${actualizado.clasificacion}.`);
              }}
            />
          )}

          <p className="aviso-exito" role="status" hidden={!aviso}>
            {aviso}
          </p>

          <dl className="datos-cliente">
            <div>
              <dt>Teléfono</dt>
              <dd className="celda-numero">{cliente.telefono}</dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd className="celda-correo">{cliente.correo}</dd>
            </div>
            <div>
              <dt>DPI/NIT</dt>
              <dd>{cliente.dpi_nit || 'Consumidor final'}</dd>
            </div>
            <div>
              <dt>Dirección</dt>
              <dd>{cliente.direccion || 'Sin dirección'}</dd>
            </div>
            <div>
              <dt>Registrado</dt>
              <dd>
                {formatearFecha(cliente.creado_en)}
                {cliente.registrado_por && `, por ${cliente.registrado_por}`}
              </dd>
            </div>
          </dl>

          <h2 className="titulo-seccion">Historial de contacto</h2>

          {puedeRegistrar && <NuevaInteraccion idCliente={id} alRegistrar={agregar} />}

          <p className="aviso-exito" role="status" hidden={!avisoHistorial}>
            {avisoHistorial}
          </p>

          {interacciones.length === 0 ? (
            <div className="vacio">
              <p>
                Todavía no hay contactos registrados con este cliente.
                {puedeRegistrar ? ' Agrega el primero arriba.' : ''}
              </p>
            </div>
          ) : (
            <ol className="historial">
              {interacciones.map((i) => {
                const Icono = ICONO_POR_TIPO[i.tipo] ?? MessageCircle;
                return (
                  <li key={i.id}>
                    <span className="historial-icono">
                      <Icono aria-hidden="true" size={18} />
                    </span>
                    <div className="historial-contenido">
                      <p className="historial-titulo">
                        <strong>{i.tipo}</strong>
                        <time dateTime={i.fecha}>{formatearFechaHora(i.fecha)}</time>
                      </p>
                      <p className="historial-descripcion">{i.descripcion}</p>
                      <p className="celda-secundaria">Registró: {i.registrado_por}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
