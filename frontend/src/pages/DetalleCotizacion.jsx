// Cotización en un formato claro para el cliente, lista para imprimir (HU-12),
// con el seguimiento y la conversión a venta (HU-13).
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { cotizacionesApi } from '../api/cotizaciones.js';
import { useAuth } from '../context/AuthContext.jsx';
import SeguimientoCotizacion from '../components/SeguimientoCotizacion.jsx';
import { formatearDia, formatearQuetzales } from '../utils/formato.js';

const KM = new Intl.NumberFormat('es-GT');

export default function DetalleCotizacion() {
  const { id } = useParams();
  const recienCreada = useLocation().state?.recienCreada;
  const { usuario } = useAuth();
  const [cotizacion, setCotizacion] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    cotizacionesApi
      .obtener(id)
      .then(setCotizacion)
      .catch((err) => setError(err.message));
  }, [id]);

  return (
    <section className="pagina">
      <div className="acciones-cotizacion no-imprimir">
        <Link to="/cotizaciones" className="enlace-volver">
          <ArrowLeft aria-hidden="true" size={18} />
          Volver a cotizaciones
        </Link>
        {cotizacion && (
          <button type="button" className="boton-principal" onClick={() => window.print()}>
            <Printer aria-hidden="true" size={18} />
            Imprimir
          </button>
        )}
      </div>

      {recienCreada && cotizacion && cotizacion.estado === 'Enviada' && (
        <p className="aviso-exito no-imprimir" role="status">
          Cotización {cotizacion.numero} generada. El prospecto quedó en etapa {cotizacion.etapa_prospecto}.
        </p>
      )}

      {cotizacion && (
        <SeguimientoCotizacion
          cotizacion={cotizacion}
          esDueno={cotizacion.id_vendedor === usuario.id}
          alCambiar={setCotizacion}
        />
      )}

      {error && (
        <div className="vacio">
          <p>{error}</p>
        </div>
      )}
      {!cotizacion && !error && <p className="cargando" role="status">Cargando cotización…</p>}

      {cotizacion && (
        <article className="documento-cotizacion">
          <header className="documento-encabezado">
            <div>
              <p className="documento-empresa" translate="no">
                AutoVentas GT, S.A.
              </p>
              <p className="nota">Venta de vehículos nuevos y usados</p>
            </div>
            <div className="documento-numero">
              <h1>Cotización</h1>
              <p className="celda-numero">{cotizacion.numero}</p>
              <span className={`etapa estado-cotizacion-${cotizacion.estado.toLowerCase()}`}>{cotizacion.estado}</span>
            </div>
          </header>

          <dl className="documento-fechas">
            <div>
              <dt>Fecha</dt>
              <dd>{formatearDia(cotizacion.fecha_emision)}</dd>
            </div>
            <div>
              <dt>Vigente hasta</dt>
              <dd>
                {formatearDia(cotizacion.vigente_hasta)} ({cotizacion.vigencia_dias} días)
              </dd>
            </div>
          </dl>

          <div className="documento-columnas">
            <section>
              <h2>Cliente</h2>
              <p className="documento-dato-principal">{cotizacion.cliente}</p>
              <p>{cotizacion.cliente_telefono}</p>
              <p>{cotizacion.cliente_correo}</p>
              {cotizacion.cliente_dpi_nit && <p>DPI/NIT {cotizacion.cliente_dpi_nit}</p>}
            </section>
            <section>
              <h2>Vehículo</h2>
              <p className="documento-dato-principal">
                {cotizacion.marca} {cotizacion.modelo} {cotizacion.anio}
              </p>
              <p>
                {cotizacion.condicion} · {cotizacion.color}
              </p>
              <p>
                {cotizacion.transmision} · {cotizacion.combustible} · {KM.format(cotizacion.kilometraje)} km
              </p>
            </section>
          </div>

          <table className="documento-montos">
            <caption className="solo-lector">Detalle del precio</caption>
            <tbody>
              <tr>
                <th scope="row">Precio de lista</th>
                <td>{formatearQuetzales(cotizacion.precio_lista)}</td>
              </tr>
              <tr>
                <th scope="row">Descuento</th>
                <td>− {formatearQuetzales(cotizacion.descuento)}</td>
              </tr>
              <tr className="documento-total">
                <th scope="row">Total</th>
                <td>{formatearQuetzales(cotizacion.total)}</td>
              </tr>
            </tbody>
          </table>

          <footer className="documento-pie">
            <p>
              Atendido por <strong>{cotizacion.vendedor}</strong> · {cotizacion.vendedor_correo}
            </p>
            <p className="nota">
              Precios en quetzales. Oferta válida hasta el {formatearDia(cotizacion.vigente_hasta)} o mientras el vehículo esté
              disponible.
            </p>
          </footer>
        </article>
      )}
    </section>
  );
}
