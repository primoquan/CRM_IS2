// Pantalla de clientes.
// HU-03: registrar clientes. HU-04: buscar, ordenar y modificar sus datos. HU-06: filtrar por clasificación.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, Search, UserPlus } from 'lucide-react';
import { clientesApi } from '../api/clientes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CLASIFICACIONES, ROLES } from '../config/menu.js';
import { formatearFecha } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import ClienteFormulario from '../components/ClienteFormulario.jsx';

// Permisos según el diseño de APIs (Entregable 7)
const PUEDEN_REGISTRAR = [ROLES.VENDEDOR, ROLES.ADMIN];
const PUEDEN_MODIFICAR = [ROLES.VENDEDOR, ROLES.GERENTE];

// Columnas que se pueden ordenar (HU-04)
const ORDENES = {
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
  clasificacion: (a, b) => a.clasificacion.localeCompare(b.clasificacion, 'es'),
  creado_en: (a, b) => new Date(a.creado_en) - new Date(b.creado_en),
};

function BotonOrden({ campo, orden, setOrden, children }) {
  const activo = orden.campo === campo;
  const Icono = !activo ? ArrowUpDown : orden.asc ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      className="boton-orden"
      onClick={() => setOrden({ campo, asc: activo ? !orden.asc : true })}
    >
      {children}
      <Icono aria-hidden="true" size={16} />
    </button>
  );
}

export default function Clientes() {
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error
  const [buscando, setBuscando] = useState(false);
  const [texto, setTexto] = useState('');
  const [clasificacion, setClasificacion] = useState('');
  const [orden, setOrden] = useState({ campo: 'creado_en', asc: false });
  const [aviso, setAviso] = useState('');
  const [editando, setEditando] = useState(null); // null = cerrado, 'nuevo' o el cliente a modificar
  const ultimaBusqueda = useRef(0);
  const puedeRegistrar = PUEDEN_REGISTRAR.includes(usuario.rol);
  const puedeModificar = PUEDEN_MODIFICAR.includes(usuario.rol);

  const cargar = useCallback(async (filtros) => {
    // Si el usuario sigue escribiendo, solo cuenta la respuesta de la última búsqueda
    const numero = ++ultimaBusqueda.current;
    setBuscando(true);
    try {
      const lista = await clientesApi.listar(filtros);
      if (numero !== ultimaBusqueda.current) return;
      setClientes(lista);
      setEstado('listo');
    } catch {
      if (numero === ultimaBusqueda.current) setEstado('error');
    } finally {
      if (numero === ultimaBusqueda.current) setBuscando(false);
    }
  }, []);

  // Busca 300 ms después de que el usuario deja de escribir (debounce); el filtro aplica de una vez
  const textoBuscado = texto.trim();
  useEffect(() => {
    const espera = setTimeout(() => cargar({ buscar: textoBuscado, clasificacion }), textoBuscado ? 300 : 0);
    return () => clearTimeout(espera);
  }, [textoBuscado, clasificacion, cargar]);

  const hayFiltros = Boolean(textoBuscado || clasificacion);
  const descripcionFiltros = [textoBuscado && `para "${textoBuscado}"`, clasificacion && `en ${clasificacion}`]
    .filter(Boolean)
    .join(' ');

  const ordenados = useMemo(() => {
    const comparar = ORDENES[orden.campo];
    const lista = [...clientes].sort(comparar);
    return orden.asc ? lista : lista.reverse();
  }, [clientes, orden]);

  const ariaSort = (campo) => (orden.campo === campo ? (orden.asc ? 'ascending' : 'descending') : 'none');

  async function guardar(datos) {
    if (editando === 'nuevo') {
      const nuevo = await clientesApi.registrar(datos);
      setClientes((lista) => [nuevo, ...lista]);
      setAviso(`Cliente ${nuevo.nombre} registrado.`);
    } else {
      const actualizado = await clientesApi.actualizar(editando.id, datos);
      setClientes((lista) => lista.map((c) => (c.id === actualizado.id ? actualizado : c)));
      setAviso(`Cambios de ${actualizado.nombre} guardados.`);
    }
    setEditando(null);
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Clientes</h1>
          <p className="nota">Los datos de contacto de cada cliente, en un solo lugar y no en hojas de cálculo.</p>
        </div>
        {puedeRegistrar && (
          <button type="button" className="boton-principal" onClick={() => setEditando('nuevo')} disabled={estado === 'error'}>
            <UserPlus aria-hidden="true" size={18} />
            Nuevo cliente
          </button>
        )}
      </div>

      <div className="filtros">
        <div className="barra-busqueda">
          <label htmlFor="buscar-cliente" className="solo-lector">
            Buscar cliente
          </label>
          <Search aria-hidden="true" size={18} className="icono-busqueda" />
          <input
            id="buscar-cliente"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Nombre, teléfono, correo o DPI/NIT"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>
        <div className="filtro-clasificacion">
          <label htmlFor="filtro-clasificacion" className="solo-lector">
            Filtrar por clasificación
          </label>
          <select id="filtro-clasificacion" value={clasificacion} onChange={(e) => setClasificacion(e.target.value)}>
            <option value="">Todas las clasificaciones</option>
            {CLASIFICACIONES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="aviso-exito" role="status" hidden={!aviso}>
        {aviso}
      </p>

      <p className="conteo" aria-live="polite">
        {estado === 'listo' &&
          (buscando
            ? 'Buscando…'
            : `${clientes.length} ${clientes.length === 1 ? 'cliente' : 'clientes'}${descripcionFiltros ? ` ${descripcionFiltros}` : ''}`)}
      </p>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando clientes…</p>}

      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar los clientes. Revisa que el backend esté corriendo.</p>
          <button type="button" className="boton-secundario" onClick={() => cargar({ buscar: textoBuscado, clasificacion })}>
            Intentar otra vez
          </button>
        </div>
      )}

      {estado === 'listo' && clientes.length === 0 && (
        <div className="vacio">
          <p>
            {hayFiltros
              ? 'No hay clientes con esos filtros. Revisa lo que escribiste o elige "Todas las clasificaciones".'
              : `Todavía no hay clientes. ${puedeRegistrar ? 'Registra el primero con "Nuevo cliente".' : ''}`}
          </p>
        </div>
      )}

      {estado === 'listo' && clientes.length > 0 && (
        <>
          <div className="orden-movil">
            <label htmlFor="orden-clientes">Ordenar por</label>
            <select
              id="orden-clientes"
              value={`${orden.campo}:${orden.asc ? 'asc' : 'desc'}`}
              onChange={(e) => {
                const [campo, sentido] = e.target.value.split(':');
                setOrden({ campo, asc: sentido === 'asc' });
              }}
            >
              <option value="creado_en:desc">Más recientes primero</option>
              <option value="creado_en:asc">Más antiguos primero</option>
              <option value="nombre:asc">Nombre (A a Z)</option>
              <option value="nombre:desc">Nombre (Z a A)</option>
              <option value="clasificacion:asc">Clasificación</option>
            </select>
          </div>

          <table className="tabla">
            <caption className="solo-lector">Clientes registrados. Los encabezados con botón ordenan la lista.</caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={ariaSort('nombre')}>
                  <BotonOrden campo="nombre" orden={orden} setOrden={setOrden}>
                    Cliente
                  </BotonOrden>
                </th>
                <th scope="col">Teléfono</th>
                <th scope="col">Correo</th>
                <th scope="col" aria-sort={ariaSort('clasificacion')}>
                  <BotonOrden campo="clasificacion" orden={orden} setOrden={setOrden}>
                    Clasificación
                  </BotonOrden>
                </th>
                <th scope="col" aria-sort={ariaSort('creado_en')}>
                  <BotonOrden campo="creado_en" orden={orden} setOrden={setOrden}>
                    Registrado
                  </BotonOrden>
                </th>
                {puedeModificar && (
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {ordenados.map((c) => (
                <tr key={c.id}>
                  <td data-etiqueta="Cliente">
                    <span>
                      <Link to={`/clientes/${c.id}`} className="celda-principal enlace-tabla">
                        {c.nombre}
                      </Link>
                      {c.dpi_nit && <span className="celda-secundaria">DPI/NIT {c.dpi_nit}</span>}
                    </span>
                  </td>
                  <td data-etiqueta="Teléfono" className="celda-numero">
                    {c.telefono}
                  </td>
                  <td data-etiqueta="Correo" className="celda-correo">
                    {c.correo}
                  </td>
                  <td data-etiqueta="Clasificación">{c.clasificacion}</td>
                  <td data-etiqueta="Registrado">
                    <span>
                      <span className="celda-principal">{formatearFecha(c.creado_en)}</span>
                      {c.registrado_por && <span className="celda-secundaria">por {c.registrado_por}</span>}
                      {c.actualizado_en && (
                        <span className="celda-secundaria">modificado {formatearFecha(c.actualizado_en)}</span>
                      )}
                    </span>
                  </td>
                  {puedeModificar && (
                    <td className="celda-acciones">
                      <button type="button" className="boton-texto" onClick={() => setEditando(c)}>
                        Editar<span className="solo-lector"> a {c.nombre}</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {(puedeRegistrar || puedeModificar) && (
        <Dialogo
          abierto={editando !== null}
          titulo={editando === 'nuevo' ? 'Nuevo cliente' : 'Editar cliente'}
          alCerrar={() => setEditando(null)}
        >
          <ClienteFormulario
            cliente={editando === 'nuevo' ? null : editando}
            alGuardar={guardar}
            alCancelar={() => setEditando(null)}
          />
        </Dialogo>
      )}
    </section>
  );
}
