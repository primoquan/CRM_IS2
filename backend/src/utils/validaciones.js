// Validaciones que usan varios módulos.
// Correo: algo@dominio.ext. Cada parte del dominio va separada por un punto, así la
// expresión no retrocede (backtracking) aunque el texto sea muy largo.
export const CORREO_VALIDO = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
export const UUID_VALIDO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Error con código HTTP para las reglas de negocio (400, 403, 404, 409...).
// El manejador de errores de app.js devuelve su mensaje tal cual.
export class ErrorDeNegocio extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}
