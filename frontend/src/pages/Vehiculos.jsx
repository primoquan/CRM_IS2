// Catálogo de vehículos. HU-10: el Administrador registra y edita.
// HU-11: todos filtran por marca, condición, precio y estado, y ven el inventario por modelo.
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { vehiculosApi } from '../api/vehiculos.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearQuetzales } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import VehiculoFormulario from '../components/VehiculoFormulario.jsx';

const ESTADOS = ['Disponible', 'Reservado', 'Vendido'];
const FILTROS_VACIOS = { marca: '', condicion: '', precioMin: '', precioMax: '', estado: '' };
const KM = new Intl.NumberFormat('es-GT');

export default function Vehiculos() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === ROLES.ADMIN;
  const [vehiculos, setVehiculos] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [inventario, setInventario] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const [aviso, setAviso] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nuevo' | vehículo

  const cargar = useCallback(async (filtrosActuales) => {
    try {
      const [lista, resumen] = await Promise.all([vehiculosApi.listar(filtrosActuales), vehiculosApi.inventario()]);
      setVehiculos(lista);
      setInventario(resumen);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  // Los precios se escriben: se espera 400 ms después de la última tecla antes de buscar
  useEffect(() => {
    const espera = setTimeout(() => cargar(filtros), 400);
    return () => clearTimeout(espera);
  }, [filtros, cargar]);

  const marcas = [...new Set(inventario.map((i) => i.marca))];
  const hayFiltros = Object.values(filtros).some(Boolean);
  const cambiarFiltro = (e) => setFiltros((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function guardar(datos) {
    if (editando === 'nuevo') {
      const nuevo = await vehiculosApi.registrar(datos);
      setAviso(`${nuevo.marca} ${nuevo.modelo} ${nuevo.anio} registrado como Disponible.`);
    } else {
      const v = await vehiculosApi.actualizar(editando.id, datos);
      setAviso(`Cambios de ${v.marca} ${v.modelo} ${v.anio} guardados.`);
    }
    setEditando(null);
    cargar(filtros);
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Vehículos</h1>
          <p className="nota">El catálogo de unidades nuevas y usadas con sus características y su precio.</p>
        </div>
        {esAdmin && (
          <button type="button" className="boton-principal" onClick={() => setEditando('nuevo')}>
            <Plus aria-hidden="true" size={18} />
            Nuevo vehículo
          </button>
        )}
      </div>

      {inventario.length > 0 && (
        <details className="inventario">
          <summary>
            Inventario por modelo: {inventario.reduce((t, i) => t + i.disponibles, 0)} disponibles de{' '}
            {inventario.reduce((t, i) => t + i.disponibles + i.reservados + i.vendidos, 0)}
          </summary>
          <table className="tabla tabla-compacta">
            <caption className="solo-lector">Unidades por modelo según su estado</caption>
            <thead>
              <tr>
                <th scope="col">Modelo</th>
                <th scope="col">Disponibles</th>
                <th scope="col">Reservados</th>
                <th scope="col">Vendidos</th>
              </tr>
            </thead>
            <tbody>
              {inventario.map((i) => (
                <tr key={`${i.marca}-${i.modelo}`} className={i.disponibles === 0 ? 'fila-inactiva' : undefined}>
                  <td data-etiqueta="Modelo">
                    {i.marca} {i.modelo}
                  </td>
                  <td data-etiqueta="Disponibles" className="celda-numero">
                    <strong>{i.disponibles}</strong>
                  </td>
                  <td data-etiqueta="Reservados" className="celda-numero">
                    {i.reservados}
                  </td>
                  <td data-etiqueta="Vendidos" className="celda-numero">
                    {i.vendidos}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      <fieldset className="filtros filtros-vehiculos">
        <legend className="solo-lector">Filtrar el catálogo</legend>
        <div>
          <label htmlFor="filtro-marca">Marca</label>
          <select id="filtro-marca" name="marca" value={filtros.marca} onChange={cambiarFiltro}>
            <option value="">Todas</option>
            {marcas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-condicion">Condición</label>
          <select id="filtro-condicion" name="condicion" value={filtros.condicion} onChange={cambiarFiltro}>
            <option value="">Nuevo y usado</option>
            <option value="Nuevo">Nuevo</option>
            <option value="Usado">Usado</option>
          </select>
        </div>
        <div>
          <label htmlFor="filtro-precioMin">Precio desde (Q)</label>
          <input id="filtro-precioMin" name="precioMin" type="number" inputMode="numeric" min="0" step="5000" placeholder="0" value={filtros.precioMin} onChange={cambiarFiltro} />
        </div>
        <div>
          <label htmlFor="filtro-precioMax">Precio hasta (Q)</label>
          <input id="filtro-precioMax" name="precioMax" type="number" inputMode="numeric" min="0" step="5000" placeholder="Sin límite" value={filtros.precioMax} onChange={cambiarFiltro} />
        </div>
        <div>
          <label htmlFor="filtro-estado">Estado</label>
          <select id="filtro-estado" name="estado" value={filtros.estado} onChange={cambiarFiltro}>
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        {hayFiltros && (
          <button type="button" className="boton-texto limpiar-filtros" onClick={() => setFiltros(FILTROS_VACIOS)}>
            Quitar filtros
          </button>
        )}
      </fieldset>

      <p className="aviso-exito" role="status" hidden={!aviso}>
        {aviso}
      </p>
      <p className="conteo" aria-live="polite">
        {estado === 'listo' && `${vehiculos.length} ${vehiculos.length === 1 ? 'vehículo' : 'vehículos'}`}
      </p>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando catálogo…</p>}
      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar el catálogo. Revisa que el backend esté corriendo.</p>
        </div>
      )}
      {estado === 'listo' && vehiculos.length === 0 && (
        <div className="vacio">
          <p>No hay vehículos con esos filtros. Prueba con otro rango de precio o quita los filtros.</p>
        </div>
      )}

      {estado === 'listo' && vehiculos.length > 0 && (
        <table className="tabla">
          <caption className="solo-lector">Catálogo de vehículos</caption>
          <thead>
            <tr>
              <th scope="col">Vehículo</th>
              <th scope="col">Detalles</th>
              <th scope="col">Kilometraje</th>
              <th scope="col">Precio</th>
              <th scope="col">Estado</th>
              {esAdmin && (
                <th scope="col">
                  <span className="solo-lector">Acciones</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr key={v.id}>
                <td data-etiqueta="Vehículo">
                  <span>
                    <span className="celda-principal">
                      {v.marca} {v.modelo} {v.anio}
                    </span>
                    <span className="celda-secundaria">{v.condicion}</span>
                  </span>
                </td>
                <td data-etiqueta="Detalles">
                  {v.color} · {v.transmision} · {v.combustible}
                </td>
                <td data-etiqueta="Kilometraje" className="celda-numero">
                  {KM.format(v.kilometraje)} km
                </td>
                <td data-etiqueta="Precio" className="celda-numero">
                  {formatearQuetzales(v.precio)}
                </td>
                <td data-etiqueta="Estado">
                  <span className={`etapa estado-vehiculo-${v.estado.toLowerCase()}`}>{v.estado}</span>
                </td>
                {esAdmin && (
                  <td className="celda-acciones">
                    {v.estado !== 'Vendido' && (
                      <button type="button" className="boton-texto" onClick={() => setEditando(v)}>
                        Editar
                        <span className="solo-lector">
                          {' '}
                          {v.marca} {v.modelo} {v.anio}
                        </span>
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {esAdmin && (
        <Dialogo abierto={editando !== null} titulo={editando === 'nuevo' ? 'Nuevo vehículo' : 'Editar vehículo'} alCerrar={() => setEditando(null)}>
          {editando && (
            <VehiculoFormulario vehiculo={editando === 'nuevo' ? null : editando} alGuardar={guardar} alCancelar={() => setEditando(null)} />
          )}
        </Dialogo>
      )}
    </section>
  );
}
