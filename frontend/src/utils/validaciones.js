// Validaciones que usan varios formularios (las mismas reglas que valida el backend).

// Correo: algo@dominio.ext. Cada parte del dominio va separada por un punto, así la
// expresión no retrocede (backtracking) aunque el texto sea muy largo.
export const CORREO_VALIDO = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
