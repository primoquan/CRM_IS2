// Rutas de la aplicación. Cada pantalla del menú se protege con los roles de config/menu.js.
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import { MENU } from './config/menu.js';
import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import Proximamente from './pages/Proximamente.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        <Route index element={<Inicio />} />
        {MENU.filter((opcion) => opcion.historia).map((opcion) => (
          <Route
            key={opcion.ruta}
            path={opcion.ruta}
            element={
              <RutaProtegida roles={opcion.roles}>
                <Proximamente titulo={opcion.texto} descripcion={opcion.descripcion} historia={opcion.historia} />
              </RutaProtegida>
            }
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
