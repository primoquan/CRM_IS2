// Pantalla de inicio después del login: muestra las opciones del rol y para qué sirve cada una.
import { Link, useLocation } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { menuDelRol } from '../config/menu.js';

export default function Inicio() {
  const { usuario } = useAuth();
  const aviso = useLocation().state?.aviso;
  const opciones = menuDelRol(usuario.rol).filter((opcion) => opcion.ruta !== '/');

  return (
    <section className="pagina">
      {aviso && (
        <p className="mensaje-error" role="alert">
          <CircleAlert aria-hidden="true" size={18} />
          {aviso}
        </p>
      )}
      <h1>Hola, {usuario.nombre}</h1>
      <p className="nota">Entraste como {usuario.rol}. Esto es lo que puedes hacer:</p>

      <ul className="opciones">
        {opciones.map(({ ruta, texto, descripcion, icono: Icono }) => (
          <li key={ruta}>
            <Link to={ruta} className="opcion">
              <Icono aria-hidden="true" size={24} className="opcion-icono" />
              <span>
                <span className="opcion-titulo">{texto}</span>
                <span className="opcion-descripcion">{descripcion}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
