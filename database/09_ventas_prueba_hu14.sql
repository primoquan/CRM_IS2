-- AutoVentas CRM - Ventas de prueba para ver los reportes (HU-14) y el dashboard (HU-15)
-- Son datos inventados. Correr después de 01_esquema.sql y 02_datos_prueba.sql.
-- Agrega 9 vehículos ya vendidos, cada uno con su prospecto (Ganado), su cotización (Aceptada)
-- y su venta, en septiembre, octubre y noviembre de 2026.

-- Segundo vendedor de prueba: en la base compartida se llama vendedor2@ (creado desde la pantalla
-- Usuarios) y en una base nueva vendedora2@ (02_datos_prueba.sql). Si no existe ninguno, se crea
-- vendedora2@autoventas.test con la contraseña Prueba123 (cifrada con bcrypt por pgcrypto).
INSERT INTO usuario (nombre, correo, clave_hash, id_rol)
SELECT 'Vendedora Dos', 'vendedora2@autoventas.test', crypt('Prueba123', gen_salt('bf', 10)), 3
WHERE NOT EXISTS (
    SELECT 1 FROM usuario WHERE LOWER(correo) IN ('vendedor2@autoventas.test', 'vendedora2@autoventas.test')
);

DO $$
DECLARE
    venta_prueba RECORD;
    id_cli UUID;
    id_ven UUID;
    id_veh UUID;
    id_pro UUID;
    id_cot UUID;
BEGIN
    FOR venta_prueba IN
        SELECT * FROM (VALUES
            -- cliente,          vendedor,                     marca,    modelo,    año,  precio,    descuento, pago,        fecha de venta
            ('1000000000202', 'vendedor@autoventas.test',   'Kia',    'Picanto', 2025, 105000.00, 3000.00,   'Contado',    '2026-09-12 10:30'),
            ('1000000000404', 'vendedor2@autoventas.test', 'Toyota', 'Hilux',   2024, 335000.00, 10000.00,  'Financiado', '2026-09-26 16:00'),
            ('1000000000707', 'vendedor@autoventas.test',   'Suzuki', 'Swift',   2024, 118000.00, 0.00,      'Contado',    '2026-10-03 11:15'),
            ('1234567-8',     'vendedor2@autoventas.test', 'Toyota', 'Hilux',   2024, 335000.00, 15000.00,  'Financiado', '2026-10-14 09:45'),
            ('1000000000404', 'vendedor2@autoventas.test', 'Kia',    'Picanto', 2025, 105000.00, 0.00,      'Contado',    '2026-10-22 15:30'),
            ('1000000000202', 'vendedor@autoventas.test',   'Toyota', 'RAV4',    2023, 255000.00, 5000.00,   'Financiado', '2026-11-04 12:00'),
            ('1234567-8',     'vendedor2@autoventas.test', 'Toyota', 'Hilux',   2024, 335000.00, 12000.00,  'Financiado', '2026-11-06 10:00'),
            ('1000000000707', 'vendedor@autoventas.test',   'Kia',    'Picanto', 2025, 105000.00, 2000.00,   'Contado',    '2026-11-10 17:20'),
            ('1000000000404', 'vendedor@autoventas.test',   'Suzuki', 'Swift',   2024, 118000.00, 3000.00,   'Contado',    '2026-11-13 11:00')
        ) AS v (dpi_nit, correo, marca, modelo, anio, precio, descuento, forma_pago, fecha)
    LOOP
        SELECT id_cliente INTO id_cli FROM cliente WHERE dpi_nit = venta_prueba.dpi_nit;
        SELECT id_usuario INTO id_ven FROM usuario WHERE LOWER(correo) = venta_prueba.correo;
        IF id_ven IS NULL AND venta_prueba.correo = 'vendedor2@autoventas.test' THEN
            SELECT id_usuario INTO id_ven FROM usuario WHERE LOWER(correo) = 'vendedora2@autoventas.test';
        END IF;
        IF id_cli IS NULL THEN
            RAISE EXCEPTION 'No existe el cliente con DPI/NIT %. Corre primero 02_datos_prueba.sql.', venta_prueba.dpi_nit;
        END IF;
        IF id_ven IS NULL THEN
            RAISE EXCEPTION 'No existe el usuario %. Corre primero 02_datos_prueba.sql.', venta_prueba.correo;
        END IF;

        -- Cada venta es una unidad distinta (un vehículo se vende una sola vez)
        INSERT INTO vehiculo (marca, modelo, anio, condicion, color, precio, kilometraje, transmision, combustible, estado)
        VALUES (venta_prueba.marca, venta_prueba.modelo, venta_prueba.anio,
                CASE WHEN venta_prueba.anio >= 2024 THEN 'Nuevo' ELSE 'Usado' END,
                'Blanco', venta_prueba.precio, 0, 'Manual', 'Gasolina', 'Vendido')
        RETURNING id_vehiculo INTO id_veh;

        INSERT INTO prospecto (id_cliente, id_usuario_asignado, id_vehiculo_interes, fuente, etapa,
                               fecha_registro, id_usuario_creador)
        VALUES (id_cli, id_ven, id_veh, 'Visita', 'Ganado',
                venta_prueba.fecha::timestamp AT TIME ZONE 'America/Guatemala' - INTERVAL '10 days', id_ven)
        RETURNING id_prospecto INTO id_pro;

        INSERT INTO cotizacion (id_prospecto, id_vehiculo, id_usuario, numero_cotizacion, fecha_emision,
                                precio_lista, descuento, total, estado)
        VALUES (id_pro, id_veh, id_ven,
                'COT-2026-' || LPAD(nextval('cotizacion_correlativo')::text, 4, '0'),
                venta_prueba.fecha::date - 5,
                venta_prueba.precio, venta_prueba.descuento, venta_prueba.precio - venta_prueba.descuento, 'Aceptada')
        RETURNING id_cotizacion INTO id_cot;

        INSERT INTO venta (id_cotizacion, id_cliente, id_usuario, id_vehiculo, fecha_venta, monto_final, forma_pago)
        VALUES (id_cot, id_cli, id_ven, id_veh,
                venta_prueba.fecha::timestamp AT TIME ZONE 'America/Guatemala',
                venta_prueba.precio - venta_prueba.descuento, venta_prueba.forma_pago);

        -- Al vender, el cliente pasa a Activo (si ya era Frecuente, se queda Frecuente)
        UPDATE cliente SET clasificacion = 'Activo' WHERE id_cliente = id_cli AND clasificacion <> 'Frecuente';
    END LOOP;
END $$;
