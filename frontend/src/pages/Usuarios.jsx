// Pantalla de administración de usuarios (HU-02). Solo la ve el Administrador.
import { useCallback, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { usuariosApi } from '../api/usuarios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Dialogo from '../components/Dialogo.jsx';
import UsuarioFormulario from '../components/UsuarioFormulario.jsx';

export default function Usuarios() {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error
  const [aviso, setAviso] = useState('');
  const [editando, setEditando] = useState(null); // null = cerrado, 'nuevo' o el usuario a editar
  const [porDesactivar, setPorDesactivar] = useState(null);
  const [errorAccion, setErrorAccion] = useState('');

  const cargar = useCallback(async () => {
    setEstado('cargando');
    try {
      const [lista, listaRoles] = await Promise.all([usuariosApi.listar(), usuariosApi.listarRoles()]);
      setUsuarios(lista);
      setRoles(listaRoles);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function reemplazarEnLista(actualizado) {
    setUsuarios((lista) => {
      const existe = lista.some((u) => u.id === actualizado.id);
      return existe ? lista.map((u) => (u.id === actualizado.id ? actualizado : u)) : [...lista, actualizado];
    });
  }

  async function guardar(datos) {
    if (editando === 'nuevo') {
      reemplazarEnLista(await usuariosApi.crear(datos));
      setAviso(`Usuario ${datos.nombre} creado.`);
    } else {
      reemplazarEnLista(await usuariosApi.actualizar(editando.id, datos));
      setAviso('Cambios guardados.');
    }
    setEditando(null);
  }

  async function cambiarEstado(usuario, activo) {
    setErrorAccion('');
    try {
      reemplazarEnLista(await usuariosApi.actualizar(usuario.id, { activo }));
      setAviso(activo ? `Usuario ${usuario.nombre} activado.` : `Usuario ${usuario.nombre} desactivado.`);
      setPorDesactivar(null);
    } catch (error) {
      setErrorAccion(error.message);
    }
  }

  return (
    <section className="pagina">
      <div className="encabezado-pagina">
        <div>
          <h1>Usuarios</h1>
          <p className="nota">Crea usuarios, asígnales un rol y desactiva a quien ya no deba entrar al sistema.</p>
        </div>
        <button type="button" className="boton-principal" onClick={() => setEditando('nuevo')} disabled={estado !== 'listo'}>
          <UserPlus aria-hidden="true" size={18} />
          Nuevo usuario
        </button>
      </div>

      <p className="aviso-exito" role="status" hidden={!aviso}>
        {aviso}
      </p>

      {estado === 'cargando' && <p className="cargando" role="status">Cargando usuarios…</p>}

      {estado === 'error' && (
        <div className="vacio">
          <p>No pudimos cargar los usuarios. Revisa que el backend esté corriendo.</p>
          <button type="button" className="boton-secundario" onClick={cargar}>
            Intentar otra vez
          </button>
        </div>
      )}

      {estado === 'listo' && (
        <table className="tabla">
          <caption className="solo-lector">Usuarios del sistema</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Correo</th>
              <th scope="col">Rol</th>
              <th scope="col">Estado</th>
              <th scope="col">
                <span className="solo-lector">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const esUnoMismo = u.id === yo.id;
              return (
                <tr key={u.id} className={u.activo ? undefined : 'fila-inactiva'}>
                  <td data-etiqueta="Nombre">
                    <span>
                      {u.nombre}
                      {esUnoMismo && <span className="etiqueta-tu"> (tú)</span>}
                    </span>
                  </td>
                  <td data-etiqueta="Correo" className="celda-correo">
                    {u.correo}
                  </td>
                  <td data-etiqueta="Rol">{u.rol}</td>
                  <td data-etiqueta="Estado">
                    <span className={`estado ${u.activo ? 'estado-activo' : 'estado-inactivo'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="celda-acciones">
                    <button type="button" className="boton-texto" onClick={() => setEditando(u)}>
                      Editar<span className="solo-lector"> a {u.nombre}</span>
                    </button>
                    {!esUnoMismo &&
                      (u.activo ? (
                        <button
                          type="button"
                          className="boton-texto boton-texto-peligro"
                          onClick={() => {
                            setErrorAccion('');
                            setPorDesactivar(u);
                          }}
                        >
                          Desactivar<span className="solo-lector"> a {u.nombre}</span>
                        </button>
                      ) : (
                        <button type="button" className="boton-texto" onClick={() => cambiarEstado(u, true)}>
                          Activar<span className="solo-lector"> a {u.nombre}</span>
                        </button>
                      ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <Dialogo abierto={editando !== null} titulo={editando === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'} alCerrar={() => setEditando(null)}>
        <UsuarioFormulario
          usuario={editando === 'nuevo' ? null : editando}
          roles={roles}
          esUnoMismo={editando !== 'nuevo' && editando?.id === yo.id}
          alGuardar={guardar}
          alCancelar={() => setEditando(null)}
        />
      </Dialogo>

      <Dialogo abierto={porDesactivar !== null} titulo="Desactivar usuario" alCerrar={() => setPorDesactivar(null)}>
        <p>
          <strong>{porDesactivar?.nombre}</strong> ya no podrá iniciar sesión. Sus datos se conservan y puedes volver a
          activarlo cuando quieras.
        </p>
        <p className="mensaje-error" role="alert" hidden={!errorAccion}>
          {errorAccion}
        </p>
        <div className="acciones-formulario">
          <button type="button" className="boton-secundario" onClick={() => setPorDesactivar(null)}>
            Cancelar
          </button>
          <button type="button" className="boton-peligro" onClick={() => cambiarEstado(porDesactivar, false)}>
            Desactivar usuario
          </button>
        </div>
      </Dialogo>
    </section>
  );
}
