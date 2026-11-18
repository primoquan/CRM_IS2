// Pantalla de cotizaciones (HU-12). El Vendedor genera y ve las suyas; el Gerente ve todas.
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { cotizacionesApi } from '../api/cotizaciones.js';
import { prospectosApi } from '../api/prospectos.js';
import { vehiculosApi } from '../api/vehiculos.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearDia, formatearQuetzales } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import CotizacionFormulario from '../components/CotizacionFormulario.jsx';

export default function Cotizaciones() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const esVendedor = usuario.rol === ROLES.VENDEDOR;
  const [cotizaciones, setCotizaciones] = useState([]);
  const [prospectos, setProspectos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [estado, setEstado] = useState('cargando');
  // Si viene desde Prospectos con "Cotizar", el formulario se abre con ese prospecto elegido
  const idProspectoInicial = ubicacion.state?.idProspecto;
  const [generando, setGenerando] = useState(Boolean(idProspectoInicial));

  const cargar = useCallback(async () => {
    try {
      const [lista, misProspectos, disponibles] = await Promise.all([
        cotizacionesApi.listar(),
        esVendedor ? prospectosApi.listar() : Promise.resolve([]),
        esVendedor ? vehiculosApi.paraCotizar() : Promise.resolve([]),
      ]);
      setCotizaciones(lista);
      setProspectos(misProspectos.filter((p) => p.etapa !== 'Ganado' && p.etapa !== 'Perdido'));
      setVehiculos(disponibles);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, [esVendedor]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function generar(datos) {
    const nueva = await cotizacionesApi.generar(datos);
    // Al generarla se abre lista para ver e imprimir
    navegar(`/cotizaciones/${nueva.id}`, { state: { recienCreada: true } });
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Cotizaciones</h1>
          <p className="nota">
            {esVendedor ? 'Las ofertas formales que has enviado a tus prospectos.' : 'Las ofertas formales de todos los vendedores.'}
          </p>
        </div>
        {esVendedor && (
          <button type="button" className="boton-principal" onClick={() => setGenerando(true)} disabled={estado !== 'listo'}>
            <Plus aria-hidden="true" size={18} />
            Nueva cotización
          </button>
        )}
      </div>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando cotizaciones…</p>}
      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar las cotizaciones. Revisa que el backend esté corriendo.</p>
        </div>
      )}
      {estado === 'listo' && cotizaciones.length === 0 && (
        <div className="vacio">
          <p>Todavía no hay cotizaciones. {esVendedor ? 'Genera la primera con "Nueva cotización".' : ''}</p>
        </div>
      )}

      {estado === 'listo' && cotizaciones.length > 0 && (
        <table className="tabla">
          <caption className="solo-lector">Cotizaciones</caption>
          <thead>
            <tr>
              <th scope="col">Número</th>
              <th scope="col">Cliente</th>
              <th scope="col">Vehículo</th>
              <th scope="col">Total</th>
              <th scope="col">Vigente hasta</th>
              <th scope="col">Estado</th>
              {!esVendedor && <th scope="col">Vendedor</th>}
            </tr>
          </thead>
          <tbody>
            {cotizaciones.map((c) => (
              <tr key={c.id}>
                <td data-etiqueta="Número">
                  <Link to={`/cotizaciones/${c.id}`} className="enlace-tabla celda-numero">
                    {c.numero}
                  </Link>
                </td>
                <td data-etiqueta="Cliente">{c.cliente}</td>
                <td data-etiqueta="Vehículo">
                  {c.marca} {c.modelo} {c.anio}
                </td>
                <td data-etiqueta="Total" className="celda-numero">
                  {formatearQuetzales(c.total)}
                </td>
                <td data-etiqueta="Vigente hasta" className="celda-numero">
                  {formatearDia(c.vigente_hasta)}
                </td>
                <td data-etiqueta="Estado">
                  {c.id_venta ? (
                    <span className="etapa estado-cotizacion-vendida">Vendida</span>
                  ) : (
                    <span className={`etapa estado-cotizacion-${c.estado.toLowerCase()}`}>{c.estado}</span>
                  )}
                </td>
                {!esVendedor && <td data-etiqueta="Vendedor">{c.vendedor}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {esVendedor && (
        <Dialogo abierto={generando && estado === 'listo'} titulo="Nueva cotización" alCerrar={() => setGenerando(false)}>
          <CotizacionFormulario
            prospectos={prospectos}
            vehiculos={vehiculos}
            idProspectoInicial={idProspectoInicial}
            alGuardar={generar}
            alCancelar={() => setGenerando(false)}
          />
        </Dialogo>
      )}
    </section>
  );
}
