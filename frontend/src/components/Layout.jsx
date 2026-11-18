// Marco de las pantallas internas: menú lateral con las opciones del rol y el botón de
// cerrar sesión, visible en todas las pantallas (HU-01). En el celular el menú se despliega.
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { menuDelRol } from '../config/menu.js';

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  // En el celular, la tecla Escape cierra el menú desplegado
  useEffect(() => {
    if (!menuAbierto) return undefined;
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') setMenuAbierto(false);
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [menuAbierto]);

  function salir() {
    cerrarSesion();
    navegar('/login', { replace: true });
  }

  return (
    <div className="app">
      <a className="saltar" href="#contenido">
        Ir al contenido
      </a>

      <header className="barra-movil">
        <span className="marca" translate="no">
          AutoVentas CRM
        </span>
        <button
          type="button"
          className="boton-icono"
          aria-expanded={menuAbierto}
          aria-controls="menu-lateral"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          {menuAbierto ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          <span className="solo-lector">{menuAbierto ? 'Cerrar menú' : 'Abrir menú'}</span>
        </button>
      </header>

      <aside id="menu-lateral" className={`lateral${menuAbierto ? ' abierto' : ''}`}>
        <div className="marca marca-lateral" translate="no">
          AutoVentas CRM
        </div>

        <nav aria-label="Menú principal">
          <ul className="menu">
            {menuDelRol(usuario.rol).map(({ ruta, texto, icono: Icono }) => (
              <li key={ruta}>
                <NavLink to={ruta} end={ruta === '/'} onClick={() => setMenuAbierto(false)}>
                  <Icono aria-hidden="true" size={20} />
                  {texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sesion">
          <p className="sesion-nombre">{usuario.nombre}</p>
          <p className="sesion-rol">{usuario.rol}</p>
          <button type="button" className="boton-salir" onClick={salir}>
            <LogOut aria-hidden="true" size={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main id="contenido" className="contenido" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
