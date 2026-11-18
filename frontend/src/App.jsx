// Pantalla inicial del proyecto base: solo comprueba que el frontend llega a la API.
// En la HU-01 se reemplaza por la pantalla de inicio de sesión.
import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function App() {
  const [estado, setEstado] = useState({ cargando: true });

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((respuesta) => respuesta.json())
      .then((datos) => setEstado({ cargando: false, datos }))
      .catch(() => setEstado({ cargando: false, error: true }));
  }, []);

  return (
    <main className="contenedor">
      <h1>AutoVentas CRM</h1>
      <p>Proyecto base: React + Node.js (Express) + PostgreSQL en Supabase.</p>
      <div className="tarjeta">
        <h2>Estado de la conexión</h2>
        {estado.cargando && <p>Revisando la API...</p>}
        {estado.error && <p className="error">No se pudo conectar con la API. ¿Está corriendo el backend?</p>}
        {estado.datos && (
          <p className={estado.datos.ok ? 'ok' : 'error'}>
            API: activa · Base de datos: {estado.datos.baseDeDatos}
            {estado.datos.ok && ` · Roles cargados: ${estado.datos.roles}`}
          </p>
        )}
      </div>
    </main>
  );
}
