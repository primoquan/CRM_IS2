-- AutoVentas CRM - Cambio para la HU-04 Buscar y modificar cliente
-- Correr UNA vez en Supabase (SQL Editor), después de 03_clientes_hu03.sql.
-- Criterio de la HU-04: "el sistema guarda la fecha del cambio".

ALTER TABLE cliente ADD COLUMN IF NOT EXISTS actualizado_en TIMESTAMPTZ;
ALTER TABLE cliente ADD COLUMN IF NOT EXISTS id_usuario_modifico UUID REFERENCES usuario (id_usuario);

-- Para buscar sin importar tildes: "maria" encuentra "María"
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Búsquedas más rápidas por nombre sin importar mayúsculas
CREATE INDEX IF NOT EXISTS idx_cliente_nombre_minusculas ON cliente (LOWER(nombre));
