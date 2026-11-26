-- AutoVentas CRM - Datos de prueba
-- Son datos inventados (no son clientes reales). Correr después de 01_esquema.sql.
-- Cantidades del objetivo SMART del MVP: al menos 1 usuario por rol, 8 clientes, 10 vehículos y 3 prospectos.
-- La contraseña de los usuarios de prueba es: Prueba123

INSERT INTO rol (id_rol, nombre_rol) VALUES
    (1, 'Administrador'),
    (2, 'Gerente Comercial'),
    (3, 'Vendedor');

-- La contraseña se cifra con bcrypt dentro de PostgreSQL (pgcrypto), así no queda ningún hash en el archivo
INSERT INTO usuario (nombre, correo, clave_hash, id_rol)
SELECT u.nombre, u.correo, crypt('Prueba123', gen_salt('bf', 10)), u.id_rol
FROM (VALUES
    ('Admin de Prueba',    'admin@autoventas.test',      1),
    ('Gerente de Prueba',  'gerente@autoventas.test',    2),
    ('Vendedor de Prueba', 'vendedor@autoventas.test',   3),
    -- Segundo vendedor, para probar la asignación de prospectos (HU-08)
    ('Vendedora Dos',      'vendedora2@autoventas.test', 3)
) AS u (nombre, correo, id_rol);

INSERT INTO cliente (nombre, dpi_nit, telefono, correo, direccion, clasificacion) VALUES
    ('Ana López',        '1000000000101', '5000-0001', 'ana.lopez@correo.test',     'Zona 10, Ciudad de Guatemala', 'Potencial'),
    ('Carlos Méndez',    '1000000000202', '5000-0002', 'carlos.mendez@correo.test', 'Mixco, Guatemala',             'Activo'),
    ('María Pérez',      '1000000000303', '5000-0003', 'maria.perez@correo.test',   'Villa Nueva, Guatemala',       'Potencial'),
    ('José Ramírez',     '1000000000404', '5000-0004', 'jose.ramirez@correo.test',  'Zona 1, Ciudad de Guatemala',  'Frecuente'),
    ('Lucía Hernández',  '1000000000505', '5000-0005', 'lucia.h@correo.test',       'Antigua Guatemala',            'Potencial'),
    ('Pedro García',     NULL,            '5000-0006', 'pedro.garcia@correo.test',  'Escuintla',                    'Inactivo'),
    ('Sofía Castillo',   '1000000000707', '5000-0007', 'sofia.c@correo.test',       'Zona 15, Ciudad de Guatemala', 'Activo'),
    ('Transportes Demo', '1234567-8',     '2200-0008', 'ventas@transportes.test',   'Zona 12, Ciudad de Guatemala', 'Potencial');

-- Los clientes de prueba quedan como registrados por el vendedor de prueba (HU-03)
UPDATE cliente SET id_usuario_creador = (SELECT id_usuario FROM usuario WHERE correo = 'vendedor@autoventas.test')
WHERE id_usuario_creador IS NULL;

INSERT INTO vehiculo (marca, modelo, anio, condicion, color, precio, kilometraje, transmision, combustible, estado) VALUES
    ('Toyota',     'Corolla',  2025, 'Nuevo', 'Blanco', 215000.00,      0, 'Automática', 'Gasolina', 'Disponible'),
    ('Toyota',     'Hilux',    2024, 'Nuevo', 'Gris',   335000.00,      0, 'Manual',     'Diésel',   'Disponible'),
    ('Honda',      'Civic',    2022, 'Usado', 'Negro',  165000.00,  38000, 'Automática', 'Gasolina', 'Disponible'),
    ('Mazda',      'CX-5',     2023, 'Usado', 'Rojo',   210000.00,  25000, 'Automática', 'Gasolina', 'Disponible'),
    ('Kia',        'Picanto',  2025, 'Nuevo', 'Azul',   105000.00,      0, 'Manual',     'Gasolina', 'Disponible'),
    ('Hyundai',    'Tucson',   2021, 'Usado', 'Plata',  175000.00,  52000, 'Automática', 'Gasolina', 'Reservado'),
    ('Nissan',     'Frontier', 2020, 'Usado', 'Blanco', 190000.00,  80000, 'Manual',     'Diésel',   'Disponible'),
    ('Suzuki',     'Swift',    2024, 'Nuevo', 'Rojo',   118000.00,      0, 'Manual',     'Gasolina', 'Disponible'),
    ('Mitsubishi', 'L200',     2019, 'Usado', 'Gris',   160000.00,  95000, 'Manual',     'Diésel',   'Disponible'),
    ('Toyota',     'RAV4',     2023, 'Usado', 'Negro',  255000.00,  30000, 'Automática', 'Híbrido',  'Disponible');

-- 3 prospectos asignados al vendedor de prueba
INSERT INTO prospecto (id_cliente, id_usuario_asignado, id_vehiculo_interes, fuente, etapa, fecha_proximo_contacto, id_usuario_creador)
SELECT c.id_cliente, u.id_usuario, v.id_vehiculo, p.fuente, p.etapa, CURRENT_DATE + p.dias, u.id_usuario
FROM (VALUES
        ('1000000000101', 'Toyota', 'Corolla', 'Visita',        'Nuevo',      2),
        ('1000000000303', 'Honda',  'Civic',   'Referido',      'Contactado', 1),
        ('1000000000505', 'Mazda',  'CX-5',    'Llamada',       'Nuevo',      3)
     ) AS p (dpi_nit, marca, modelo, fuente, etapa, dias)
JOIN cliente c ON c.dpi_nit = p.dpi_nit
JOIN vehiculo v ON v.marca = p.marca AND v.modelo = p.modelo
JOIN usuario u ON u.correo = 'vendedor@autoventas.test';

-- Interacciones de prueba (HU-05): historial de Ana López y María Pérez
INSERT INTO interaccion (id_cliente, id_usuario, fecha, tipo, descripcion)
SELECT c.id_cliente, u.id_usuario, NOW() - i.hace, i.tipo, i.descripcion
FROM (VALUES
        ('1000000000101', INTERVAL '6 days', 'Visita',   'Visitó la sala de ventas y preguntó por el Toyota Corolla 2025.'),
        ('1000000000101', INTERVAL '3 days', 'Llamada',  'Se le explicaron las opciones de financiamiento. Quiere comparar con un usado.'),
        ('1000000000101', INTERVAL '1 day',  'WhatsApp', 'Pidió fotos del interior del Corolla. Se enviaron.'),
        ('1000000000303', INTERVAL '2 days', 'Correo',   'Se envió la ficha técnica del Honda Civic 2022.')
     ) AS i (dpi_nit, hace, tipo, descripcion)
JOIN cliente c ON c.dpi_nit = i.dpi_nit
JOIN usuario u ON u.correo = 'vendedor@autoventas.test';
