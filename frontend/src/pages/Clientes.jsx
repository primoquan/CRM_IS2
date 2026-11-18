// Pantalla de clientes. HU-03: registrar clientes. (HU-04 agrega búsqueda y edición.)
import { useCallback, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { clientesApi } from '../api/clientes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearFecha } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import ClienteFormulario from '../components/ClienteFormulario.jsx';

// Según el diseño de APIs (Entregable 7), registran clientes el Vendedor y el Administrador
const PUEDEN_REGISTRAR = [ROLES.VENDEDOR, ROLES.ADMIN];

export default function Clientes() {
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error
  const [aviso, setAviso] = useState('');
  const [registrando, setRegistrando] = useState(false);
  const puedeRegistrar = PUEDEN_REGISTRAR.includes(usuario.rol);

  const cargar = useCallback(async () => {
    setEstado('cargando');
    try {
      setClientes(await clientesApi.listar());
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function registrar(datos) {
    const nuevo = await clientesApi.registrar(datos);
    setClientes((lista) => [nuevo, ...lista]);
    setAviso(`Cliente ${nuevo.nombre} registrado.`);
    setRegistrando(false);
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Clientes</h1>
          <p className="nota">Los datos de contacto de cada cliente, en un solo lugar y no en hojas de cálculo.</p>
        </div>
        {puedeRegistrar && (
          <button type="button" className="boton-principal" onClick={() => setRegistrando(true)} disabled={estado !== 'listo'}>
            <UserPlus aria-hidden="true" size={18} />
            Nuevo cliente
          </button>
        )}
      </div>

      <p className="aviso-exito" role="status" hidden={!aviso}>
        {aviso}
      </p>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando clientes…</p>}

      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar los clientes. Revisa que el backend esté corriendo.</p>
          <button type="button" className="boton-secundario" onClick={cargar}>
            Intentar otra vez
          </button>
        </div>
      )}

      {estado === 'listo' && clientes.length === 0 && (
        <div className="vacio">
          <p>Todavía no hay clientes. {puedeRegistrar ? 'Registra el primero con "Nuevo cliente".' : ''}</p>
        </div>
      )}

      {estado === 'listo' && clientes.length > 0 && (
        <table className="tabla">
          <caption className="solo-lector">Clientes registrados</caption>
          <thead>
            <tr>
              <th scope="col">Cliente</th>
              <th scope="col">Teléfono</th>
              <th scope="col">Correo</th>
              <th scope="col">Clasificación</th>
              <th scope="col">Registrado</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td data-etiqueta="Cliente">
                  <span>
                    <span className="celda-principal">{c.nombre}</span>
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
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {puedeRegistrar && (
        <Dialogo abierto={registrando} titulo="Nuevo cliente" alCerrar={() => setRegistrando(false)}>
          <ClienteFormulario alGuardar={registrar} alCancelar={() => setRegistrando(false)} />
        </Dialogo>
      )}
    </section>
  );
}
