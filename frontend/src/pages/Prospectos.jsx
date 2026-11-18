// Pantalla de prospectos. HU-07: registrar prospectos. (HU-08 asigna vendedor y HU-09 maneja las etapas.)
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { prospectosApi } from '../api/prospectos.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearDia } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import ProspectoFormulario from '../components/ProspectoFormulario.jsx';

export default function Prospectos() {
  const { usuario } = useAuth();
  const [prospectos, setProspectos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error
  const [aviso, setAviso] = useState('');
  const [registrando, setRegistrando] = useState(false);
  const esVendedor = usuario.rol === ROLES.VENDEDOR;

  const cargar = useCallback(async () => {
    setEstado('cargando');
    try {
      const [lista, listaVehiculos] = await Promise.all([prospectosApi.listar(), prospectosApi.vehiculos()]);
      setProspectos(lista);
      setVehiculos(listaVehiculos);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function registrar(datos) {
    const nuevo = await prospectosApi.registrar(datos);
    setProspectos((lista) => [nuevo, ...lista]);
    setAviso(`Prospecto de ${nuevo.cliente} registrado${nuevo.asignado ? ` y asignado a ${nuevo.asignado}` : ''}.`);
    setRegistrando(false);
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Prospectos</h1>
          <p className="nota">
            {esVendedor
              ? 'Las personas interesadas en un vehículo que tienes a tu cargo.'
              : 'Todas las personas interesadas en un vehículo y el vendedor que las atiende.'}
          </p>
        </div>
        <button type="button" className="boton-principal" onClick={() => setRegistrando(true)} disabled={estado !== 'listo'}>
          <Plus aria-hidden="true" size={18} />
          Nuevo prospecto
        </button>
      </div>

      <p className="aviso-exito" role="status" hidden={!aviso}>
        {aviso}
      </p>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando prospectos…</p>}

      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar los prospectos. Revisa que el backend esté corriendo.</p>
          <button type="button" className="boton-secundario" onClick={cargar}>
            Intentar otra vez
          </button>
        </div>
      )}

      {estado === 'listo' && prospectos.length === 0 && (
        <div className="vacio">
          <p>Todavía no hay prospectos. Registra el primero con "Nuevo prospecto".</p>
        </div>
      )}

      {estado === 'listo' && prospectos.length > 0 && (
        <table className="tabla">
          <caption className="solo-lector">Prospectos</caption>
          <thead>
            <tr>
              <th scope="col">Cliente</th>
              <th scope="col">Vehículo de interés</th>
              <th scope="col">Fuente</th>
              <th scope="col">Etapa</th>
              <th scope="col">Próximo contacto</th>
              {!esVendedor && <th scope="col">Vendedor</th>}
            </tr>
          </thead>
          <tbody>
            {prospectos.map((p) => (
              <tr key={p.id}>
                <td data-etiqueta="Cliente">
                  <span>
                    <Link to={`/clientes/${p.id_cliente}`} className="celda-principal enlace-tabla">
                      {p.cliente}
                    </Link>
                    <span className="celda-secundaria">{p.cliente_telefono}</span>
                  </span>
                </td>
                <td data-etiqueta="Vehículo">{p.vehiculo}</td>
                <td data-etiqueta="Fuente">{p.fuente}</td>
                <td data-etiqueta="Etapa">
                  <span className="etapa">{p.etapa}</span>
                </td>
                <td data-etiqueta="Próximo contacto" className="celda-numero">
                  {formatearDia(p.fecha_proximo_contacto)}
                </td>
                {!esVendedor && (
                  <td data-etiqueta="Vendedor">{p.asignado ?? <span className="sin-asignar">Sin asignar</span>}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Dialogo abierto={registrando} titulo="Nuevo prospecto" alCerrar={() => setRegistrando(false)}>
        <ProspectoFormulario vehiculos={vehiculos} alGuardar={registrar} alCancelar={() => setRegistrando(false)} />
      </Dialogo>
    </section>
  );
}
