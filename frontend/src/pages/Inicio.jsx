// Pantalla de inicio después del login: saluda y muestra las opciones del rol.
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { menuDelRol } from '../config/menu.js';

export default function Inicio() {
  const { usuario } = useAuth();
  const aviso = useLocation().state?.aviso;
  const opciones = menuDelRol(usuario.rol).filter((opcion) => opcion.ruta !== '/');

  return (
    <section>
      {aviso && <p className="mensaje-error">{aviso}</p>}
      <h1>Hola, {usuario.nombre}</h1>
      <p>
        Entraste como <strong>{usuario.rol}</strong>. Estas son tus opciones:
      </p>
      <div className="cuadricula">
        {opciones.map((opcion) => (
          <Link key={opcion.ruta} to={opcion.ruta} className="tarjeta-opcion">
            <span>{opcion.texto}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
