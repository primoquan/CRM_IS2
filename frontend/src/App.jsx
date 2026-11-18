// Rutas de la aplicación. Cada pantalla del menú se protege con los roles de config/menu.js.
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import { MENU, ROLES } from './config/menu.js';
import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import Proximamente from './pages/Proximamente.jsx';
import Usuarios from './pages/Usuarios.jsx';
import Clientes from './pages/Clientes.jsx';
import FichaCliente from './pages/FichaCliente.jsx';
import Prospectos from './pages/Prospectos.jsx';
import Vehiculos from './pages/Vehiculos.jsx';
import Cotizaciones from './pages/Cotizaciones.jsx';
import Reportes from './pages/Reportes.jsx';
import DetalleCotizacion from './pages/DetalleCotizacion.jsx';

// Pantallas ya programadas. Las demás opciones del menú muestran "Próximamente".
const PANTALLAS = {
  '/usuarios': Usuarios,
  '/clientes': Clientes,
  '/prospectos': Prospectos,
  '/vehiculos': Vehiculos,
  '/cotizaciones': Cotizaciones,
  '/reportes': Reportes,
};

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
        <Route
          path="/cotizaciones/:id"
          element={
            <RutaProtegida roles={[ROLES.VENDEDOR, ROLES.GERENTE]}>
              <DetalleCotizacion />
            </RutaProtegida>
          }
        />
        <Route
          path="/clientes/:id"
          element={
            <RutaProtegida roles={Object.values(ROLES)}>
              <FichaCliente />
            </RutaProtegida>
          }
        />
        {MENU.filter((opcion) => opcion.historia).map((opcion) => {
          const Pantalla = PANTALLAS[opcion.ruta];
          return (
            <Route
              key={opcion.ruta}
              path={opcion.ruta}
              element={
                <RutaProtegida roles={opcion.roles}>
                  {Pantalla ? (
                    <Pantalla />
                  ) : (
                    <Proximamente titulo={opcion.texto} descripcion={opcion.descripcion} historia={opcion.historia} />
                  )}
                </RutaProtegida>
              }
            />
          );
        })}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
