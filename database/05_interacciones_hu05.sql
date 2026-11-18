-- AutoVentas CRM - Cambio para la HU-05 Historial de interacciones
-- Correr UNA vez en Supabase (SQL Editor), después de 04_clientes_hu04.sql.
-- Criterio de la HU-05: "una interacción registrada no se puede borrar, solo agregar una nueva".
-- Además de que la API no tiene ruta para editar ni borrar, la base de datos lo impide.

CREATE OR REPLACE FUNCTION impedir_cambios_interaccion() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'Las interacciones no se pueden modificar ni borrar; registra una nueva.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS interaccion_inmutable ON interaccion;
CREATE TRIGGER interaccion_inmutable
    BEFORE UPDATE OR DELETE ON interaccion
    FOR EACH ROW EXECUTE FUNCTION impedir_cambios_interaccion();
