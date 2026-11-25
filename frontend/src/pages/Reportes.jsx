// HU-14: reporte de ventas por período, rendimiento por vendedor y top 5 de vehículos.
// Lo ven el Gerente Comercial y el Administrador.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleAlert, Printer } from 'lucide-react';
import { reportesApi } from '../api/reportes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearDia, formatearFechaHora, formatearQuetzales, hoyISO } from '../utils/formato.js';

const dos = (n) => String(n).padStart(2, '0');

// Último día de un mes (mes de 1 a 12)
function finDeMes(anio, mes) {
  return `${anio}-${dos(mes)}-${dos(new Date(anio, mes, 0).getDate())}`;
}

// Períodos rápidos, calculados con la fecha de hoy en Guatemala
function periodos() {
  const hoy = hoyISO();
  const [anio, mes] = hoy.split('-').map(Number);
  const anioPasado = mes === 1 ? anio - 1 : anio;
  const mesPasado = mes === 1 ? 12 : mes - 1;
  const hace2 = new Date(anio, mes - 3, 1);
  return [
    { id: 'mes', texto: 'Este mes', desde: `${anio}-${dos(mes)}-01`, hasta: hoy },
    { id: 'pasado', texto: 'Mes pasado', desde: `${anioPasado}-${dos(mesPasado)}-01`, hasta: finDeMes(anioPasado, mesPasado) },
    { id: 'tres', texto: 'Últimos 3 meses', desde: `${hace2.getFullYear()}-${dos(hace2.getMonth() + 1)}-01`, hasta: hoy },
    { id: 'anio', texto: 'Este año', desde: `${anio}-01-01`, hasta: hoy },
  ];
}

const porcentaje = (parte, total) => (Number(total) > 0 ? Math.round((Number(parte) / Number(total)) * 100) : 0);

export default function Reportes() {
  const { usuario } = useAuth();
  const puedeVerCotizacion = usuario.rol === ROLES.GERENTE;
  const [rapidos] = useState(periodos);
  const [fechas, setFechas] = useState({ desde: rapidos[0].desde, hasta: rapidos[0].hasta });
  const [reporte, setReporte] = useState(null);
  const [estado, setEstado] = useState('cargando');
  const [error, setError] = useState('');

  const cargar = useCallback(async (periodo) => {
    setEstado('cargando');
    setError('');
    try {
      setReporte(await reportesApi.ventas(periodo));
      setEstado('listo');
    } catch (err) {
      setError(err.message);
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargar({ desde: rapidos[0].desde, hasta: rapidos[0].hasta });
  }, [cargar, rapidos]);

  function elegirRapido(p) {
    setFechas({ desde: p.desde, hasta: p.hasta });
    cargar({ desde: p.desde, hasta: p.hasta });
  }

  function enviar(evento) {
    evento.preventDefault();
    if (!fechas.desde || !fechas.hasta) {
      setError('Escribe las dos fechas.');
      return;
    }
    cargar(fechas);
  }

  const activo = rapidos.find((p) => p.desde === reporte?.desde && p.hasta === reporte?.hasta)?.id;
  const total = reporte ? Number(reporte.resumen.total) : 0;
  const maxVehiculo = reporte?.vehiculos[0]?.ventas ?? 0;

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Reportes de ventas</h1>
          <p className="nota">Lo que se vendió en el período, quién lo vendió y qué vehículos salen más.</p>
        </div>
        {estado === 'listo' && (
          <button type="button" className="boton-secundario no-imprimir" onClick={() => window.print()}>
            <Printer aria-hidden="true" size={18} />
            Imprimir
          </button>
        )}
      </div>

      <form className="periodo no-imprimir" onSubmit={enviar} noValidate>
        <fieldset className="selector-tipo periodo-rapido">
          <legend className="solo-lector">Período rápido</legend>
          {rapidos.map((p) => (
            <button
              key={p.id}
              type="button"
              className={activo === p.id ? 'seleccionado' : undefined}
              aria-pressed={activo === p.id}
              onClick={() => elegirRapido(p)}
            >
              {p.texto}
            </button>
          ))}
        </fieldset>
        <div className="periodo-fechas">
          <div>
            <label htmlFor="reporte-desde">Desde</label>
            <input
              id="reporte-desde"
              type="date"
              max={fechas.hasta || undefined}
              value={fechas.desde}
              onChange={(e) => setFechas((f) => ({ ...f, desde: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="reporte-hasta">Hasta</label>
            <input
              id="reporte-hasta"
              type="date"
              min={fechas.desde || undefined}
              value={fechas.hasta}
              onChange={(e) => setFechas((f) => ({ ...f, hasta: e.target.value }))}
            />
          </div>
          <button type="submit" className="boton-principal">
            Ver reporte
          </button>
        </div>
      </form>

      <p className="mensaje-error" role="alert" hidden={!error}>
        <CircleAlert aria-hidden="true" size={18} />
        {error}
      </p>

      {estado === 'cargando' && !reporte && (
        <p className="cargando" role="status">
          Cargando reporte…
        </p>
      )}

      {reporte && (
        <div className="reporte" aria-busy={estado === 'cargando'}>
          <p className="reporte-periodo">
            Del {formatearDia(reporte.desde)} al {formatearDia(reporte.hasta)}
          </p>

          <dl className="reporte-resumen">
            <div>
              <dt>Total vendido</dt>
              <dd className="reporte-cifra-principal">{formatearQuetzales(total)}</dd>
            </div>
            <div>
              <dt>Ventas</dt>
              <dd>{reporte.resumen.ventas}</dd>
            </div>
            <div>
              <dt>Promedio por venta</dt>
              <dd>{reporte.resumen.ventas > 0 ? formatearQuetzales(total / reporte.resumen.ventas) : '—'}</dd>
            </div>
          </dl>

          {reporte.resumen.ventas === 0 && (
            <div className="vacio">
              <p>No hubo ventas en este período. Prueba con otro rango de fechas.</p>
            </div>
          )}

          <div className="reporte-columnas">
            <section className="reporte-bloque">
              <h2>Rendimiento por vendedor</h2>
              <table className="tabla tabla-compacta">
                <caption className="solo-lector">Ventas y monto vendido por cada vendedor en el período</caption>
                <thead>
                  <tr>
                    <th scope="col">Vendedor</th>
                    <th scope="col">Ventas</th>
                    <th scope="col">Vendido</th>
                    <th scope="col">Parte del total</th>
                  </tr>
                </thead>
                <tbody>
                  {reporte.vendedores.map((v) => {
                    const parte = porcentaje(v.total, total);
                    return (
                      <tr key={v.id}>
                        <td data-etiqueta="Vendedor">
                          {v.nombre}
                          {!v.activo && <span className="nota"> (desactivado)</span>}
                        </td>
                        <td data-etiqueta="Ventas" className="celda-numero">
                          {v.ventas}
                        </td>
                        <td data-etiqueta="Vendido" className="celda-numero">
                          {formatearQuetzales(v.total)}
                        </td>
                        <td data-etiqueta="Parte del total">
                          <span className="barra-parte">
                            <span className="barra-relleno" style={{ width: `${parte}%` }} />
                          </span>
                          <span className="barra-texto">{parte}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <section className="reporte-bloque">
              <h2>Vehículos más vendidos</h2>
              {reporte.vehiculos.length === 0 ? (
                <p className="nota">Sin ventas en el período.</p>
              ) : (
                <ol className="top-vehiculos">
                  {reporte.vehiculos.map((v) => (
                    <li key={`${v.marca}-${v.modelo}-${v.anio}`}>
                      <div className="top-fila">
                        <span className="top-nombre">
                          {v.marca} {v.modelo} {v.anio}
                        </span>
                        <span className="top-cantidad">
                          {v.ventas} {v.ventas === 1 ? 'unidad' : 'unidades'}
                        </span>
                      </div>
                      <span className="barra-parte" aria-hidden="true">
                        <span className="barra-relleno" style={{ width: `${porcentaje(v.ventas, maxVehiculo)}%` }} />
                      </span>
                      <span className="nota">{formatearQuetzales(v.total)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          {reporte.ventas.length > 0 && (
            <section className="reporte-bloque">
              <h2>Ventas del período</h2>
              <table className="tabla">
                <caption className="solo-lector">Detalle de cada venta del período</caption>
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Cotización</th>
                    <th scope="col">Cliente</th>
                    <th scope="col">Vehículo</th>
                    <th scope="col">Vendedor</th>
                    <th scope="col">Pago</th>
                    <th scope="col">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {reporte.ventas.map((v) => (
                    <tr key={v.id}>
                      <td data-etiqueta="Fecha">{formatearFechaHora(v.fecha_venta)}</td>
                      <td data-etiqueta="Cotización" className="celda-numero">
                        {puedeVerCotizacion ? (
                          <Link to={`/cotizaciones/${v.id_cotizacion}`} className="enlace-tabla">
                            {v.numero}
                          </Link>
                        ) : (
                          v.numero
                        )}
                      </td>
                      <td data-etiqueta="Cliente">{v.cliente}</td>
                      <td data-etiqueta="Vehículo">
                        {v.marca} {v.modelo} {v.anio}
                      </td>
                      <td data-etiqueta="Vendedor">{v.vendedor}</td>
                      <td data-etiqueta="Pago">{v.forma_pago}</td>
                      <td data-etiqueta="Monto" className="celda-numero">
                        {formatearQuetzales(v.monto_final)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      )}
    </section>
  );
}
