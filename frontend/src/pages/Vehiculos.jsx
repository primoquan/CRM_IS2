// Catálogo de vehículos. HU-10: el Administrador registra y edita. Todos consultan y filtran por estado.
import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { vehiculosApi } from '../api/vehiculos.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../config/menu.js';
import { formatearQuetzales } from '../utils/formato.js';
import Dialogo from '../components/Dialogo.jsx';
import VehiculoFormulario from '../components/VehiculoFormulario.jsx';

const ESTADOS = ['Disponible', 'Reservado', 'Vendido'];
const KM = new Intl.NumberFormat('es-GT');

export default function Vehiculos() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === ROLES.ADMIN;
  const [vehiculos, setVehiculos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [estado, setEstado] = useState('cargando');
  const [aviso, setAviso] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nuevo' | vehículo

  const cargar = useCallback(async (estadoFiltro) => {
    try {
      setVehiculos(await vehiculosApi.listar(estadoFiltro));
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargar(filtro);
  }, [filtro, cargar]);

  async function guardar(datos) {
    if (editando === 'nuevo') {
      const nuevo = await vehiculosApi.registrar(datos);
      setAviso(`${nuevo.marca} ${nuevo.modelo} ${nuevo.anio} registrado como Disponible.`);
    } else {
      const v = await vehiculosApi.actualizar(editando.id, datos);
      setAviso(`Cambios de ${v.marca} ${v.modelo} ${v.anio} guardados.`);
    }
    setEditando(null);
    cargar(filtro);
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

      <div className="filtros">
        <div className="filtro-clasificacion">
          <label htmlFor="filtro-estado" className="solo-lector">
            Filtrar por estado
          </label>
          <select id="filtro-estado" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
      </div>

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
          <p>No hay vehículos con ese estado.</p>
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
