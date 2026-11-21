-- AutoVentas CRM - Cambio para la HU-08 Asignar vendedor
-- Correr UNA vez en Supabase (SQL Editor), después de 06_prospectos_hu07.sql.
-- Criterio de la HU-08: "se guarda quién hizo el cambio y cuándo".

ALTER TABLE prospecto ADD COLUMN IF NOT EXISTS id_usuario_asigno UUID REFERENCES usuario (id_usuario);
ALTER TABLE prospecto ADD COLUMN IF NOT EXISTS asignado_en TIMESTAMPTZ;
