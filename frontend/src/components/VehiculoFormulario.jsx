// Formulario para registrar o editar un vehículo del catálogo (HU-10).
import { useState } from 'react';
import { CircleAlert } from 'lucide-react';

const ANIO_MAXIMO = new Date().getFullYear() + 1;
const OPCIONES = {
  condicion: ['Nuevo', 'Usado'],
  transmision: ['Manual', 'Automática'],
  combustible: ['Gasolina', 'Diésel', 'Híbrido', 'Eléctrico'],
};

function validar(d) {
  const e = {};
  if (!d.marca.trim()) e.marca = 'Escribe la marca.';
  if (!d.modelo.trim()) e.modelo = 'Escribe el modelo.';
  const anio = Number(d.anio);
  if (!Number.isInteger(anio) || anio < 1990 || anio > ANIO_MAXIMO) e.anio = `Entre 1990 y ${ANIO_MAXIMO}.`;
  if (!d.color.trim()) e.color = 'Escribe el color.';
  if (!(Number(d.precio) > 0)) e.precio = 'El precio debe ser mayor que cero.';
  const km = Number(d.kilometraje);
  if (!Number.isInteger(km) || km < 0) e.kilometraje = 'Número entero, cero o mayor.';
  return e;
}

export default function VehiculoFormulario({ vehiculo, alGuardar, alCancelar }) {
  const esNuevo = !vehiculo;
  const [datos, setDatos] = useState({
    marca: vehiculo?.marca ?? '',
    modelo: vehiculo?.modelo ?? '',
    anio: vehiculo?.anio ?? new Date().getFullYear(),
    condicion: vehiculo?.condicion ?? 'Nuevo',
    color: vehiculo?.color ?? '',
    precio: vehiculo ? Number(vehiculo.precio) : '',
    kilometraje: vehiculo?.kilometraje ?? 0,
    transmision: vehiculo?.transmision ?? 'Automática',
    combustible: vehiculo?.combustible ?? 'Gasolina',
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setDatos((a) => ({ ...a, [name]: value }));
    if (errores[name]) setErrores((a) => ({ ...a, [name]: undefined }));
  };

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      document.getElementById(`vehiculo-${primero}`)?.focus();
      return;
    }
    setGuardando(true);
    setErrorServidor('');
    try {
      await alGuardar({
        ...datos,
        marca: datos.marca.trim(),
        modelo: datos.modelo.trim(),
        color: datos.color.trim(),
        anio: Number(datos.anio),
        precio: Number(datos.precio),
        kilometraje: Number(datos.kilometraje),
      });
    } catch (err) {
      setErrorServidor(err.message);
      setGuardando(false);
    }
  }

  const campo = (nombre, etiqueta, props = {}) => (
    <div className="campo">
      <label htmlFor={`vehiculo-${nombre}`}>{etiqueta}</label>
      <input
        id={`vehiculo-${nombre}`}
        name={nombre}
        autoComplete="off"
        value={datos[nombre]}
        onChange={cambiar}
        aria-invalid={Boolean(errores[nombre])}
        aria-describedby={errores[nombre] ? `error-vehiculo-${nombre}` : undefined}
        {...props}
      />
      {errores[nombre] && (
        <p id={`error-vehiculo-${nombre}`} className="error-campo">
          {errores[nombre]}
        </p>
      )}
    </div>
  );

  const lista = (nombre, etiqueta) => (
    <div className="campo">
      <label htmlFor={`vehiculo-${nombre}`}>{etiqueta}</label>
      <select id={`vehiculo-${nombre}`} name={nombre} value={datos[nombre]} onChange={cambiar}>
        {OPCIONES[nombre].map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <form onSubmit={enviar} noValidate>
      <div className="campos-dobles">
        {campo('marca', 'Marca', { placeholder: 'Toyota' })}
        {campo('modelo', 'Modelo', { placeholder: 'Corolla' })}
      </div>
      <div className="campos-dobles">
        {campo('anio', 'Año', { type: 'number', inputMode: 'numeric', min: 1990, max: ANIO_MAXIMO })}
        {lista('condicion', 'Condición')}
      </div>
      <div className="campos-dobles">
        {campo('color', 'Color')}
        {campo('kilometraje', 'Kilometraje (km)', { type: 'number', inputMode: 'numeric', min: 0 })}
      </div>
      <div className="campos-dobles">
        {lista('transmision', 'Transmisión')}
        {lista('combustible', 'Combustible')}
      </div>
      {campo('precio', 'Precio (Q)', { type: 'number', inputMode: 'decimal', min: 1, step: '0.01', placeholder: '215000' })}
      {esNuevo && <p className="ayuda">Se registra con estado Disponible.</p>}

      <p className="mensaje-error" role="alert" hidden={!errorServidor}>
        <CircleAlert aria-hidden="true" size={18} />
        {errorServidor}
      </p>

      <div className="acciones-formulario">
        <button type="button" className="boton-secundario" onClick={alCancelar}>
          Cancelar
        </button>
        <button type="submit" className="boton-principal" disabled={guardando}>
          {guardando ? 'Guardando…' : esNuevo ? 'Registrar vehículo' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}
