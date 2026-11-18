-- AutoVentas CRM - Esquema de la base de datos (PostgreSQL en Supabase)
-- Sale del modelo entidad-relación del Entregable 7: 8 tablas.
-- Cómo usarlo: en Supabase, SQL Editor, pegar este archivo completo y darle Run.
-- Se puede correr varias veces: primero borra las tablas si ya existen.

DROP TABLE IF EXISTS venta, cotizacion, prospecto, interaccion, vehiculo, cliente, usuario, rol CASCADE;

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- para gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS unaccent; -- para buscar sin importar tildes (HU-04)

-- Roles del sistema (los da el enunciado)
CREATE TABLE rol (
    id_rol      INT PRIMARY KEY,
    nombre_rol  VARCHAR(50) NOT NULL UNIQUE
);

-- Usuarios que entran al sistema (HU-01, HU-02)
CREATE TABLE usuario (
    id_usuario  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre      VARCHAR(100) NOT NULL,
    correo      VARCHAR(120) NOT NULL UNIQUE,
    clave_hash  VARCHAR(100) NOT NULL,
    id_rol      INT NOT NULL REFERENCES rol (id_rol),
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Clientes (HU-03, HU-04, HU-06)
-- HU-03: nombre, teléfono y correo obligatorios; DPI/NIT y dirección opcionales;
-- se guarda quién lo registró. Consumidor final (CF) se guarda sin DPI/NIT.
CREATE TABLE cliente (
    id_cliente          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre              VARCHAR(120) NOT NULL,
    dpi_nit             VARCHAR(20) UNIQUE,
    telefono            VARCHAR(20) NOT NULL,
    correo              VARCHAR(120) NOT NULL,
    direccion           TEXT,
    clasificacion       VARCHAR(20) NOT NULL DEFAULT 'Potencial'
                        CHECK (clasificacion IN ('Potencial', 'Activo', 'Frecuente', 'Inactivo')),
    id_usuario_creador  UUID REFERENCES usuario (id_usuario),
    creado_en           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- HU-04: fecha y usuario de la última modificación
    actualizado_en      TIMESTAMPTZ,
    id_usuario_modifico UUID REFERENCES usuario (id_usuario)
);

CREATE UNIQUE INDEX uq_cliente_correo ON cliente (LOWER(correo));

-- Historial de interacciones con el cliente (HU-05). No se editan ni se borran.
CREATE TABLE interaccion (
    id_interaccion  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cliente      UUID NOT NULL REFERENCES cliente (id_cliente),
    id_usuario      UUID NOT NULL REFERENCES usuario (id_usuario),
    fecha           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tipo            VARCHAR(20) NOT NULL
                    CHECK (tipo IN ('Llamada', 'Visita', 'Correo', 'WhatsApp')),
    descripcion     TEXT NOT NULL
);

-- HU-05: las interacciones no se modifican ni se borran (la base de datos lo impide)
CREATE OR REPLACE FUNCTION impedir_cambios_interaccion() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'Las interacciones no se pueden modificar ni borrar; registra una nueva.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER interaccion_inmutable
    BEFORE UPDATE OR DELETE ON interaccion
    FOR EACH ROW EXECUTE FUNCTION impedir_cambios_interaccion();

-- Catálogo de vehículos (HU-10, HU-11)
CREATE TABLE vehiculo (
    id_vehiculo  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    marca        VARCHAR(50) NOT NULL,
    modelo       VARCHAR(50) NOT NULL,
    anio         INT NOT NULL CHECK (anio BETWEEN 1990 AND 2100),
    condicion    VARCHAR(10) NOT NULL CHECK (condicion IN ('Nuevo', 'Usado')),
    color        VARCHAR(30),
    precio       DECIMAL(12, 2) NOT NULL CHECK (precio > 0),
    kilometraje  INT NOT NULL DEFAULT 0 CHECK (kilometraje >= 0),
    transmision  VARCHAR(20),
    combustible  VARCHAR(20),
    estado       VARCHAR(20) NOT NULL DEFAULT 'Disponible'
                 CHECK (estado IN ('Disponible', 'Reservado', 'Vendido'))
);

-- Prospectos (HU-07, HU-08, HU-09)
CREATE TABLE prospecto (
    id_prospecto            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cliente              UUID NOT NULL REFERENCES cliente (id_cliente),
    id_usuario_asignado     UUID REFERENCES usuario (id_usuario),
    id_vehiculo_interes     UUID REFERENCES vehiculo (id_vehiculo),
    -- HU-07: de dónde vino el prospecto
    fuente                  VARCHAR(30) NOT NULL
                            CONSTRAINT fuente_valida CHECK (fuente IN ('Visita', 'Llamada', 'Redes sociales', 'Referido')),
    etapa                   VARCHAR(20) NOT NULL DEFAULT 'Nuevo'
                            CHECK (etapa IN ('Nuevo', 'Contactado', 'Cotizado', 'En negociación', 'Ganado', 'Perdido')),
    fecha_registro          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_proximo_contacto  DATE,
    motivo_perdida          TEXT,
    id_usuario_creador      UUID REFERENCES usuario (id_usuario),
    -- HU-08: quién asignó el vendedor y cuándo
    id_usuario_asigno       UUID REFERENCES usuario (id_usuario),
    asignado_en             TIMESTAMPTZ,
    -- HU-15: cuándo se cerró (Ganado o Perdido), para la conversión del período
    cerrado_en              TIMESTAMPTZ,
    -- Regla de la HU-09: si el prospecto se pierde, el motivo es obligatorio
    CONSTRAINT motivo_si_perdido CHECK (etapa <> 'Perdido' OR motivo_perdida IS NOT NULL)
);

-- Cotizaciones (HU-12, HU-13)
CREATE TABLE cotizacion (
    id_cotizacion      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_prospecto       UUID NOT NULL REFERENCES prospecto (id_prospecto),
    id_vehiculo        UUID NOT NULL REFERENCES vehiculo (id_vehiculo),
    id_usuario         UUID NOT NULL REFERENCES usuario (id_usuario),
    numero_cotizacion  VARCHAR(20) NOT NULL UNIQUE,
    fecha_emision      DATE NOT NULL DEFAULT CURRENT_DATE,
    vigencia_dias      INT NOT NULL DEFAULT 15 CHECK (vigencia_dias > 0),
    precio_lista       DECIMAL(12, 2) NOT NULL CHECK (precio_lista > 0),
    descuento          DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (descuento >= 0),
    total              DECIMAL(12, 2) NOT NULL CHECK (total >= 0),
    estado             VARCHAR(20) NOT NULL DEFAULT 'Enviada'
                       CHECK (estado IN ('Enviada', 'Aceptada', 'Rechazada', 'Vencida')),
    CONSTRAINT descuento_valido CHECK (descuento <= precio_lista),
    -- HU-12: el total siempre es el precio de lista menos el descuento
    CONSTRAINT total_correcto CHECK (total = precio_lista - descuento)
);

-- HU-12: número correlativo de cotización (COT-2026-0001)
DROP SEQUENCE IF EXISTS cotizacion_correlativo;
CREATE SEQUENCE cotizacion_correlativo START 1;
CREATE INDEX idx_cotizacion_prospecto ON cotizacion (id_prospecto);

-- Ventas (HU-13). Una cotización da máximo una venta y un vehículo se vende una sola vez.
CREATE TABLE venta (
    id_venta       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cotizacion  UUID NOT NULL UNIQUE REFERENCES cotizacion (id_cotizacion),
    id_cliente     UUID NOT NULL REFERENCES cliente (id_cliente),
    id_usuario     UUID NOT NULL REFERENCES usuario (id_usuario),
    id_vehiculo    UUID NOT NULL UNIQUE REFERENCES vehiculo (id_vehiculo),
    fecha_venta    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    monto_final    DECIMAL(12, 2) NOT NULL CHECK (monto_final >= 0),
    forma_pago     VARCHAR(20) NOT NULL CHECK (forma_pago IN ('Contado', 'Financiado'))
);

-- Índices para las búsquedas más comunes
CREATE INDEX idx_cliente_nombre_minusculas ON cliente (LOWER(nombre));
CREATE INDEX idx_prospecto_asignado ON prospecto (id_usuario_asignado);
CREATE INDEX idx_prospecto_cerrado ON prospecto (cerrado_en) WHERE cerrado_en IS NOT NULL;
CREATE INDEX idx_interaccion_cliente ON interaccion (id_cliente, fecha);

-- Seguridad en Supabase: el backend se conecta directo a PostgreSQL (dueño de las tablas),
-- así que no le afecta. Activar RLS sin políticas bloquea el acceso desde la API pública de
-- Supabase (llave anon), que no usamos.
ALTER TABLE rol ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaccion ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehiculo ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospecto ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotizacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE venta ENABLE ROW LEVEL SECURITY;
