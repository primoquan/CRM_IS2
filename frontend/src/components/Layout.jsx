// Marco de todas las pantallas internas: barra superior con el menú del rol y el botón
// de cerrar sesión (HU-01: "puede cerrar sesión desde cualquier pantalla").
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { menuDelRol } from '../config/menu.js';

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  function salir() {
    cerrarSesion();
    navegar('/login', { replace: true });
  }

  return (
    <div className="app">
      <header className="barra">
        <span className="marca">AutoVentas CRM</span>
        <nav className="menu">
          {menuDelRol(usuario.rol).map((opcion) => (
            <NavLink key={opcion.ruta} to={opcion.ruta} end={opcion.ruta === '/'}>
              {opcion.texto}
            </NavLink>
          ))}
        </nav>
        <div className="sesion">
          <span>
            {usuario.nombre} <small>({usuario.rol})</small>
          </span>
          <button type="button" className="boton-secundario" onClick={salir}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
