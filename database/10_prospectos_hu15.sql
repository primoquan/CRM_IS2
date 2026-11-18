-- AutoVentas CRM - Cambio para la HU-15 Dashboard
-- Correr UNA vez en Supabase (SQL Editor), después de 09_ventas_prueba_hu14.sql.
-- Criterio de la HU-15: "porcentaje de conversión (prospectos ganados entre prospectos cerrados)
-- del período". Para saber en qué período se cerró cada prospecto se guarda la fecha de cierre.

ALTER TABLE prospecto ADD COLUMN IF NOT EXISTS cerrado_en TIMESTAMPTZ;

-- Prospectos ya ganados: se cerraron el día de su venta
UPDATE prospecto p
   SET cerrado_en = ve.fecha_venta
  FROM cotizacion co
  JOIN venta ve ON ve.id_cotizacion = co.id_cotizacion
 WHERE co.id_prospecto = p.id_prospecto
   AND p.etapa = 'Ganado'
   AND p.cerrado_en IS NULL;

-- Prospectos ya perdidos: no se sabe cuándo se perdieron, se toma la fecha de hoy
UPDATE prospecto SET cerrado_en = NOW() WHERE etapa = 'Perdido' AND cerrado_en IS NULL;

CREATE INDEX IF NOT EXISTS idx_prospecto_cerrado ON prospecto (cerrado_en) WHERE cerrado_en IS NOT NULL;
