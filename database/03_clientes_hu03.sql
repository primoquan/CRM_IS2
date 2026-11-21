-- AutoVentas CRM - Cambio para la HU-03 Registrar cliente
-- Correr UNA vez en Supabase (SQL Editor) si ya se habían creado las tablas con 01_esquema.sql.
-- Ajusta la tabla cliente a los criterios de aceptación de la HU-03:
--   - Nombre, teléfono y correo son obligatorios; DPI/NIT y dirección son opcionales.
--   - No se repite un cliente con el mismo DPI/NIT o el mismo correo.
--   - Se guarda el vendedor que lo registró (además de la fecha, que ya existía).

ALTER TABLE cliente ALTER COLUMN dpi_nit DROP NOT NULL;
ALTER TABLE cliente ALTER COLUMN telefono SET NOT NULL;
ALTER TABLE cliente ALTER COLUMN correo SET NOT NULL;

ALTER TABLE cliente ADD COLUMN IF NOT EXISTS id_usuario_creador UUID REFERENCES usuario (id_usuario);

-- El correo no se repite (sin importar mayúsculas)
CREATE UNIQUE INDEX IF NOT EXISTS uq_cliente_correo ON cliente (LOWER(correo));

-- Los clientes de prueba que ya existían quedan como registrados por el vendedor de prueba
UPDATE cliente
   SET id_usuario_creador = (SELECT id_usuario FROM usuario WHERE correo = 'vendedor@autoventas.test')
 WHERE id_usuario_creador IS NULL;

-- Fechas con zona horaria (TIMESTAMPTZ). Supabase guarda en UTC; así la API y la pantalla
-- muestran la hora correcta de Guatemala y no 6 horas de diferencia.
-- Solo cambia las columnas que todavía son TIMESTAMP, así que se puede correr dos veces.
DO $$
DECLARE
    col RECORD;
BEGIN
    FOR col IN
        SELECT table_name, column_name
          FROM information_schema.columns
         WHERE table_schema = 'public'
           AND data_type = 'timestamp without time zone'
           AND (table_name, column_name) IN (('usuario', 'creado_en'), ('cliente', 'creado_en'),
               ('interaccion', 'fecha'), ('prospecto', 'fecha_registro'), ('venta', 'fecha_venta'))
    LOOP
        EXECUTE format('ALTER TABLE %I ALTER COLUMN %I TYPE TIMESTAMPTZ USING %I AT TIME ZONE ''UTC''',
                       col.table_name, col.column_name, col.column_name);
    END LOOP;
END $$;
