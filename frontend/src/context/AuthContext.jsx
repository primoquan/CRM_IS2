// Guarda quién inició sesión y lo comparte con todas las pantallas.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { borrarToken, cuandoSePierdaLaSesion, guardarToken, leerToken, pedir } from '../api/http.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cerrarSesion = useCallback(() => {
    borrarToken();
    setUsuario(null);
  }, []);

  // Al abrir la app: si hay un token guardado, se pregunta a la API si sigue siendo válido
  useEffect(() => {
    cuandoSePierdaLaSesion(cerrarSesion);
    if (!leerToken()) {
      setCargando(false);
      return;
    }
    pedir('/auth/perfil')
      .then((datos) => setUsuario(datos.usuario))
      .catch(() => borrarToken())
      .finally(() => setCargando(false));
  }, [cerrarSesion]);

  async function iniciarSesion(correo, clave) {
    const datos = await pedir('/auth/login', { metodo: 'POST', datos: { correo, clave } });
    guardarToken(datos.token);
    setUsuario(datos.usuario);
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
