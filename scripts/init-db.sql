-- =============================================================================
-- SCRIPT DE INICIALIZACIÓN SANITIZADO (TEXTO PLANO PURO)
-- ENTORNO: PRODUCCIÓN LOCAL (DOCKER)
-- =============================================================================

-- 0. Activar la extensión criptográfica nativa de PostgreSQL para Bcrypt
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tabla de Usuarios (RBAC + Seguridad Criptográfica)
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('administrador', 'vendedor')),
    telegram_id VARCHAR(50) NULL,
    activo BOOLEAN DEFAULT TRUE NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla del Catálogo de Productos / Componentes Electrónicos
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(50),
    stock INTEGER DEFAULT 0 NOT NULL CHECK (stock >= 0),
    stock_minimo INTEGER DEFAULT 5 NOT NULL CHECK (stock_minimo >= 0),
    precio DECIMAL(10, 2) DEFAULT 0.00 NOT NULL CHECK (precio >= 0),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Configuración Paramétrica Global
CREATE TABLE IF NOT EXISTS configuracion (
    clave VARCHAR(50) PRIMARY KEY,
    valor VARCHAR(50) NOT NULL
);

-- Parámetro base para control global de alertas en almacén
INSERT INTO configuracion (clave, valor) 
VALUES ('stock_minimo_global', '5') 
ON CONFLICT (clave) DO NOTHING;

-- 4. Tabla Historial de Movimientos (Kardex Append-Only)
CREATE TABLE IF NOT EXISTS movimientos (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER REFERENCES productos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ingreso', 'salida', 'edicion', 'eliminacion', 'ajuste', 'devolucion')),
    cantidad INTEGER NOT NULL CHECK (cantidad >= 0),
    detalles TEXT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Auditoría Global de Errores e Intercepción para n8n
CREATE TABLE IF NOT EXISTS auditoria_errores (
    id SERIAL PRIMARY KEY,
    workflow_id VARCHAR(100) NULL,
    nodo_fallido VARCHAR(150) NULL,
    mensaje_error TEXT NOT NULL,
    fecha_fallo TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- INSERCIÓN SEMILLA DEL ADMINISTRADOR RAÍZ CON HASH BCRYPT AUTOMÁTICO
-- =============================================================================
INSERT INTO usuarios (username, password_hash, rol, telegram_id)
VALUES (
    'Alex', 
    crypt('Alex1234', gen_salt('bf', 10)), 
    'administrador', 
    NULL
)
ON CONFLICT (username) DO NOTHING;