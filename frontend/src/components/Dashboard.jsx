// HU-15: dashboard del Gerente Comercial. Funnel de ventas, conversión del período,
// ventas del período y cotizaciones abiertas, en un vistazo.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { reportesApi } from '../api/reportes.js';
import { formatearQuetzales } from '../utils/formato.js';

const PERIODOS = [
  { id: 'mes', texto: 'Este mes', del: 'del mes' },
  { id: 'anio', texto: 'Este año', del: 'del año' },
];

// Etapas abiertas en orden; Ganado y Perdido se muestran aparte como el resultado
const ABIERTAS = ['Nuevo', 'Contactado', 'Cotizado', 'En negociación'];

export default function Dashboard() {
  const [periodo, setPeriodo] = useState('mes');
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    reportesApi
      .dashboard(periodo)
      .then((d) => {
        if (!vigente) return;
        setDatos(d);
        setError('');
      })
      .catch((err) => {
        if (vigente) setError(err.message);
      });
    return () => {
      vigente = false;
    };
  }, [periodo]);

  if (error) {
    return (
      <div className="vacio">
        <p>{error}</p>
      </div>
    );
  }
  if (!datos) {
    return (
      <p className="cargando" role="status">
        Cargando el resumen comercial…
      </p>
    );
  }

  const etiqueta = PERIODOS.find((p) => p.id === periodo).del;
  const porEtapa = Object.fromEntries(datos.funnel.map((f) => [f.etapa, f.prospectos]));
  const enProceso = ABIERTAS.reduce((t, e) => t + porEtapa[e], 0);
  const maximo = Math.max(1, ...ABIERTAS.map((e) => porEtapa[e]));
  const { conversion, ventas, cotizacionesAbiertas: abiertas } = datos;
  const cantidadAbiertas = abiertas.enviadas + abiertas.aceptadas;

  return (
    <section className="dashboard" aria-labelledby="titulo-dashboard" aria-busy={datos.periodo !== periodo}>
      <div className="dashboard-encabezado">
        <h2 id="titulo-dashboard">Cómo va el área comercial</h2>
        <div className="selector-tipo periodo-rapido" role="group" aria-label="Período">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={periodo === p.id ? 'seleccionado' : undefined}
              aria-pressed={periodo === p.id}
              onClick={() => setPeriodo(p.id)}
            >
              {p.texto}
            </button>
          ))}
        </div>
      </div>

      <dl className="reporte-resumen">
        <div>
          <dt>Ventas {etiqueta}</dt>
          <dd className="reporte-cifra-principal">{formatearQuetzales(ventas.total)}</dd>
          <dd className="dato-apoyo">
            {ventas.ventas} {ventas.ventas === 1 ? 'vehículo vendido' : 'vehículos vendidos'}
          </dd>
        </div>
        <div>
          <dt>Conversión {etiqueta}</dt>
          <dd>{conversion.porcentaje === null ? '—' : `${conversion.porcentaje}%`}</dd>
          <dd className="dato-apoyo">
            {conversion.ganados + conversion.perdidos === 0
              ? 'Ningún prospecto cerrado todavía'
              : `${conversion.ganados} ganados de ${conversion.ganados + conversion.perdidos} cerrados`}
          </dd>
        </div>
        <div>
          <dt>Cotizaciones abiertas</dt>
          <dd>{cantidadAbiertas}</dd>
          <dd className="dato-apoyo">
            {cantidadAbiertas === 0
              ? 'Ninguna esperando respuesta'
              : `${formatearQuetzales(abiertas.total)} · ${abiertas.aceptadas} ${abiertas.aceptadas === 1 ? 'aceptada' : 'aceptadas'} por cerrar`}
          </dd>
        </div>
      </dl>

      <div className="funnel">
        <div className="funnel-encabezado">
          <h3>Funnel de ventas</h3>
          <p className="nota">
            {enProceso} {enProceso === 1 ? 'prospecto' : 'prospectos'} en proceso hoy
          </p>
        </div>
        <ol className="funnel-etapas">
          {ABIERTAS.map((etapa) => (
            <li key={etapa}>
              <span className="funnel-etapa">{etapa}</span>
              <span className="funnel-carril" aria-hidden="true">
                <span
                  className="funnel-barra"
                  style={{ width: porEtapa[etapa] === 0 ? '0' : `max(6px, ${(porEtapa[etapa] / maximo) * 100}%)` }}
                />
              </span>
              <span className="funnel-numero">{porEtapa[etapa]}</span>
            </li>
          ))}
        </ol>
        <p className="funnel-resultado">
          <span>
            <strong>{porEtapa.Ganado}</strong> ganados
          </span>
          <span>
            <strong>{porEtapa.Perdido}</strong> perdidos
          </span>
          <span className="nota">en total, desde el inicio</span>
        </p>
      </div>

      <Link to="/reportes" className="enlace-volver dashboard-enlace">
        Ver el reporte de ventas por vendedor y vehículo
        <ArrowRight aria-hidden="true" size={18} />
      </Link>
    </section>
  );
}
