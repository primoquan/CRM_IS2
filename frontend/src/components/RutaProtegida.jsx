// Deja ver una pantalla solo si hay sesión y, si se indica, solo a ciertos roles.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RutaProtegida({ roles, children }) {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <p className="cargando" role="status">Cargando…</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/" replace state={{ aviso: 'No tienes permiso para esa opción.' }} />;
  }
  return children;
}
