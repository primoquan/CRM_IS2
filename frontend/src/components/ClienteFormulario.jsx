// Formulario para registrar (HU-03) o modificar (HU-04) un cliente.
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { formatearFechaHora } from '../utils/formato.js';
import { CORREO_VALIDO } from '../utils/validaciones.js';

function telefonoValido(texto) {
  const digitos = texto.replace(/^\s*\+?502/, '').replace(/[\s-]/g, '');
  return /^[2-7]\d{7}$/.test(digitos);
}

function dpiNitValido(texto) {
  const valor = texto.toUpperCase().replace(/\s/g, '');
  return valor === '' || valor === 'CF' || valor === 'C/F' || /^\d{13}$/.test(valor) || /^\d{1,12}-?[\dK]$/.test(valor);
}

function validar(datos) {
  const errores = {};
  if (datos.nombre.trim().length < 3) errores.nombre = 'Escribe el nombre del cliente.';
  if (!telefonoValido(datos.telefono)) errores.telefono = 'Escribe un teléfono de 8 dígitos, por ejemplo 5555-1234.';
  if (!CORREO_VALIDO.test(datos.correo.trim())) errores.correo = 'Escribe un correo válido, por ejemplo cliente@correo.com.';
  if (!dpiNitValido(datos.dpiNit)) errores.dpiNit = 'El DPI lleva 13 dígitos y el NIT su dígito verificador (ej. 1234567-8).';
  return errores;
}

export default function ClienteFormulario({ cliente, alGuardar, alCancelar }) {
  const esNuevo = !cliente;
  const [datos, setDatos] = useState({
    nombre: cliente?.nombre ?? '',
    telefono: cliente?.telefono ?? '',
    correo: cliente?.correo ?? '',
    dpiNit: cliente?.dpi_nit ?? '',
    direccion: cliente?.direccion ?? '',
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
    const encontrados = validar(datos);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      document.getElementById(`cliente-${primero}`)?.focus();
      return;
    }
    setGuardando(true);
    setErrorServidor('');
    try {
      await alGuardar({
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
        correo: datos.correo.trim(),
        dpiNit: datos.dpiNit.trim(),
        direccion: datos.direccion.trim(),
      });
    } catch (error) {
      setErrorServidor(error.message);
      setGuardando(false);
    }
  }

  // Enlaza cada campo con su ayuda y su mensaje de error
  const describir = (campo, ayuda) => ({
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': [ayuda, errores[campo] ? `error-cliente-${campo}` : null].filter(Boolean).join(' ') || undefined,
  });

  const error = (campo) =>
    errores[campo] && (
      <p id={`error-cliente-${campo}`} className="error-campo">
        {errores[campo]}
      </p>
    );

  return (
    <form onSubmit={enviar} noValidate>
      <div className="campo">
        <label htmlFor="cliente-nombre">Nombre completo</label>
        <input id="cliente-nombre" name="nombre" autoComplete="off" value={datos.nombre} onChange={cambiar} {...describir('nombre')} />
        {error('nombre')}
      </div>

      <div className="campos-dobles">
        <div className="campo">
          <label htmlFor="cliente-telefono">Teléfono</label>
          <input
            id="cliente-telefono"
            name="telefono"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="5555-1234"
            value={datos.telefono}
            onChange={cambiar}
            {...describir('telefono')}
          />
          {error('telefono')}
        </div>

        <div className="campo">
          <label htmlFor="cliente-correo">Correo</label>
          <input
            id="cliente-correo"
            name="correo"
            type="email"
            inputMode="email"
            autoComplete="off"
            spellCheck={false}
            placeholder="cliente@correo.com"
            value={datos.correo}
            onChange={cambiar}
            {...describir('correo')}
          />
          {error('correo')}
        </div>
      </div>

      <div className="campo">
        <label htmlFor="cliente-dpiNit">
          DPI o NIT <span className="opcional">(opcional)</span>
        </label>
        <input
          id="cliente-dpiNit"
          name="dpiNit"
          autoComplete="off"
          spellCheck={false}
          value={datos.dpiNit}
          onChange={cambiar}
          {...describir('dpiNit', 'ayuda-dpiNit')}
        />
        <p id="ayuda-dpiNit" className="ayuda">
          DPI de 13 dígitos o NIT con guion. Déjalo vacío o escribe CF si es consumidor final.
        </p>
        {error('dpiNit')}
      </div>

      <div className="campo">
        <label htmlFor="cliente-direccion">
          Dirección <span className="opcional">(opcional)</span>
        </label>
        <textarea id="cliente-direccion" name="direccion" rows={2} maxLength={300} value={datos.direccion} onChange={cambiar} />
      </div>

      {cliente?.actualizado_en && (
        <p className="ayuda ultima-modificacion">
          Última modificación: {formatearFechaHora(cliente.actualizado_en)}
          {cliente.modificado_por ? `, por ${cliente.modificado_por}` : ''}.
        </p>
      )}

      <p className="mensaje-error" role="alert" hidden={!errorServidor}>
        <CircleAlert aria-hidden="true" size={18} />
        {errorServidor}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : esNuevo ? 'Registrar cliente' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}
