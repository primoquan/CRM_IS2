-- AutoVentas CRM - Cambio para la HU-07 Registrar prospecto
-- Correr UNA vez en Supabase (SQL Editor), después de 05_interacciones_hu05.sql.

-- Quién registró el prospecto (puede ser distinto del vendedor asignado)
ALTER TABLE prospecto ADD COLUMN IF NOT EXISTS id_usuario_creador UUID REFERENCES usuario (id_usuario);

-- Fuentes válidas según la HU-07: visita, llamada, redes o referido
UPDATE prospecto SET fuente = 'Visita' WHERE fuente = 'Visita a sala';
ALTER TABLE prospecto DROP CONSTRAINT IF EXISTS fuente_valida;
ALTER TABLE prospecto ADD CONSTRAINT fuente_valida
    CHECK (fuente IN ('Visita', 'Llamada', 'Redes sociales', 'Referido'));

-- Los prospectos de prueba quedan como registrados por el vendedor de prueba
UPDATE prospecto
   SET id_usuario_creador = (SELECT id_usuario FROM usuario WHERE correo = 'vendedor@autoventas.test')
 WHERE id_usuario_creador IS NULL;
