-- AutoVentas CRM - Cambio para la HU-12 Generar cotización
-- Correr UNA vez en Supabase (SQL Editor), después de 07_prospectos_hu08.sql.
-- Criterio de la HU-12: "tiene número correlativo". La secuencia da 1, 2, 3...
-- y la API arma el número COT-2026-0001.

CREATE SEQUENCE IF NOT EXISTS cotizacion_correlativo START 1;

-- El total siempre es el precio de lista menos el descuento
ALTER TABLE cotizacion DROP CONSTRAINT IF EXISTS total_correcto;
ALTER TABLE cotizacion ADD CONSTRAINT total_correcto CHECK (total = precio_lista - descuento);

CREATE INDEX IF NOT EXISTS idx_cotizacion_prospecto ON cotizacion (id_prospecto);
