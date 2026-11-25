// Funciones para llamar a la API. Agregan el token de la sesión en cada petición.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const LLAVE_TOKEN = 'autoventas_token';

// Un JWT son 3 partes en base64url separadas por punto. Si lo guardado no tiene ese formato
// (alguien lo modificó en el navegador), no se usa.
const FORMATO_JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;

export function guardarToken(token) {
  if (typeof token !== 'string' || !FORMATO_JWT.test(token)) {
    throw new Error('La respuesta del servidor no trae una sesión válida.');
  }
  localStorage.setItem(LLAVE_TOKEN, token);
}

export function leerToken() {
  const token = localStorage.getItem(LLAVE_TOKEN);
  return token && FORMATO_JWT.test(token) ? token : null;
}

export function borrarToken() {
  localStorage.removeItem(LLAVE_TOKEN);
}

// Si la API responde 401 (sesión vencida o usuario desactivado), se avisa a la app
// para que cierre la sesión. AuthContext se suscribe a este aviso.
let alPerderSesion = () => {};
export function cuandoSePierdaLaSesion(funcion) {
  alPerderSesion = funcion;
}

export async function pedir(ruta, { metodo = 'GET', datos } = {}) {
  const token = leerToken();
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: datos ? JSON.stringify(datos) : undefined,
    });
  } catch {
    // Sin internet o el backend apagado: fetch falla antes de recibir respuesta
    throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e intenta otra vez.');
  }

  const cuerpo = await respuesta.json().catch(() => ({}));

  if (respuesta.status === 401 && token) {
    alPerderSesion();
  }
  if (!respuesta.ok) {
    throw new Error(cuerpo.mensaje || 'Ocurrió un error. Intenta otra vez.');
  }
  return cuerpo;
}
