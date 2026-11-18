// Pantalla de inicio de sesión (HU-01).
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const destino = ubicacion.state?.desde || '/';

  // Al iniciar sesión, vuelve a la pantalla que se quería abrir (o al inicio)
  if (usuario) return <Navigate to={destino} replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo, clave);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <section className="login-panel" aria-hidden="true">
        <p className="login-marca" translate="no">
          AutoVentas CRM
        </p>
        <p className="login-lema">Clientes, prospectos y cotizaciones de AutoVentas GT en un solo lugar.</p>
      </section>

      <section className="login-formulario">
        <form onSubmit={enviar} noValidate>
          <p className="login-marca-movil" translate="no">
            AutoVentas CRM
          </p>
          <h1>Inicia sesión</h1>
          <p className="nota">Usa el correo y la contraseña que te dio el administrador.</p>

          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input
              id="correo"
              name="correo"
              type="email"
              placeholder="nombre@autoventas.gt"
              autoComplete="username"
              inputMode="email"
              spellCheck={false}
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'error-login' : undefined}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="clave">Contraseña</label>
            <div className="campo-clave">
              <input
                id="clave"
                name="clave"
                type={verClave ? 'text' : 'password'}
                autoComplete="current-password"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'error-login' : undefined}
                required
              />
              <button
                type="button"
                className="boton-icono boton-ver-clave"
                onClick={() => setVerClave((ver) => !ver)}
                aria-pressed={verClave}
              >
                {verClave ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
                <span className="solo-lector">{verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}</span>
              </button>
            </div>
          </div>

          <p id="error-login" className="mensaje-error" role="alert" hidden={!error}>
            <CircleAlert aria-hidden="true" size={18} />
            {error}
          </p>

          <button type="submit" className="boton-principal" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </div>
  );
}
