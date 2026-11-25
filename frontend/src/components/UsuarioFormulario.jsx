// Formulario para crear o editar un usuario (HU-02).
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { CORREO_VALIDO } from '../utils/validaciones.js';

function validar(datos, esNuevo) {
  const errores = {};
  if (datos.nombre.trim().length < 3) errores.nombre = 'Escribe el nombre completo.';
  if (!CORREO_VALIDO.test(datos.correo.trim())) errores.correo = 'Escribe un correo válido, por ejemplo nombre@autoventas.gt.';
  if (!datos.idRol) errores.idRol = 'Elige un rol.';
  if ((esNuevo || datos.clave) && datos.clave.length < 8) errores.clave = 'Usa al menos 8 caracteres.';
  return errores;
}

export default function UsuarioFormulario({ usuario, roles, esUnoMismo, alGuardar, alCancelar }) {
  const esNuevo = !usuario;
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre ?? '',
    correo: usuario?.correo ?? '',
    idRol: usuario?.id_rol ? String(usuario.id_rol) : '',
    clave: '',
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos((anteriores) => ({ ...anteriores, [name]: value }));
    if (errores[name]) setErrores((anteriores) => ({ ...anteriores, [name]: undefined }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar(datos, esNuevo);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      document.getElementById(`usuario-${primero}`)?.focus();
      return;
    }

    setGuardando(true);
    setErrorServidor('');
    try {
      const enviar = { nombre: datos.nombre.trim(), correo: datos.correo.trim(), idRol: Number(datos.idRol) };
      if (datos.clave) enviar.clave = datos.clave;
      await alGuardar(enviar);
    } catch (error) {
      setErrorServidor(error.message);
      setGuardando(false);
    }
  }

  // Props comunes para enlazar cada campo con su mensaje de error
  const propsDeError = (campo) => ({
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `error-${campo}` : undefined,
  });

  return (
    <form onSubmit={enviar} noValidate>
      <div className="campo">
        <label htmlFor="usuario-nombre">Nombre completo</label>
        <input id="usuario-nombre" name="nombre" autoComplete="off" value={datos.nombre} onChange={cambiar} {...propsDeError('nombre')} />
        {errores.nombre && <p id="error-nombre" className="error-campo">{errores.nombre}</p>}
      </div>

      <div className="campo">
        <label htmlFor="usuario-correo">Correo</label>
        <input
          id="usuario-correo"
          name="correo"
          type="email"
          inputMode="email"
          autoComplete="off"
          spellCheck={false}
          placeholder="nombre@autoventas.gt"
          value={datos.correo}
          onChange={cambiar}
          {...propsDeError('correo')}
        />
        {errores.correo && <p id="error-correo" className="error-campo">{errores.correo}</p>}
      </div>

      <div className="campo">
        <label htmlFor="usuario-idRol">Rol</label>
        <select id="usuario-idRol" name="idRol" value={datos.idRol} onChange={cambiar} disabled={esUnoMismo} {...propsDeError('idRol')}>
          <option value="" disabled>
            Elige un rol
          </option>
          {roles.map((rol) => (
            <option key={rol.id} value={rol.id}>
              {rol.nombre}
            </option>
          ))}
        </select>
        {esUnoMismo && <p className="ayuda">No puedes cambiar tu propio rol.</p>}
        {errores.idRol && <p id="error-idRol" className="error-campo">{errores.idRol}</p>}
      </div>

      <div className="campo">
        <label htmlFor="usuario-clave">{esNuevo ? 'Contraseña inicial' : 'Nueva contraseña (opcional)'}</label>
        <input
          id="usuario-clave"
          name="clave"
          type="password"
          autoComplete="new-password"
          value={datos.clave}
          onChange={cambiar}
          {...propsDeError('clave')}
          aria-describedby={errores.clave ? 'error-clave' : 'ayuda-clave'}
        />
        <p id="ayuda-clave" className="ayuda">
          {esNuevo ? 'Mínimo 8 caracteres. Compártela con la persona por un medio privado.' : 'Déjala vacía para no cambiarla.'}
        </p>
        {errores.clave && <p id="error-clave" className="error-campo">{errores.clave}</p>}
      </div>

      <p className="mensaje-error" role="alert" hidden={!errorServidor}>
        <CircleAlert aria-hidden="true" size={18} />
        {errorServidor}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : esNuevo ? 'Crear usuario' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}
