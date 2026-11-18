// Validaciones que usan varios módulos.
export const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const UUID_VALIDO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Error con código HTTP para las reglas de negocio (400, 403, 404, 409...).
// El manejador de errores de app.js devuelve su mensaje tal cual.
export class ErrorDeNegocio extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}
