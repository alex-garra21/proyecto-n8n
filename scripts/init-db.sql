-- 1. Tabla de Usuarios con Roles y Telegram ID
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('administrador', 'vendedor')),
    telegram_id VARCHAR(50) NULL -- Para autorizar al admin en el bot
);

-- 2. Tabla del Catálogo de Productos/Componentes
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(50),
    stock INTEGER DEFAULT 0 NOT NULL CHECK (stock >= 0),
    stock_minimo INTEGER DEFAULT 5 NOT NULL,
    precio DECIMAL(10, 2) DEFAULT 0.00 NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Configuración Global (Monto mínimo de alertas)
CREATE TABLE IF NOT EXISTS configuracion (
    clave VARCHAR(50) PRIMARY KEY,
    valor VARCHAR(50) NOT NULL
);

-- Insertar configuración por defecto (stock mínimo inicial = 5)
INSERT INTO configuracion (clave, valor) 
VALUES ('stock_minimo', '5') 
ON CONFLICT (clave) DO NOTHING;

-- 4. Tabla de Historial de Movimientos de Inventario (Bitácora Transaccional)
CREATE TABLE IF NOT EXISTS movimientos (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER REFERENCES productos(id) ON DELETE CASCADE,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ingreso', 'salida', 'edicion', 'eliminacion')),
    cantidad INTEGER NOT NULL,
    detalles TEXT NULL, -- Para guardar qué se editó o si se hizo desde Telegram
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla Obligatoria para Manejo de Errores (Try/Catch Global)
CREATE TABLE IF NOT EXISTS auditoria_errores (
    id SERIAL PRIMARY KEY,
    workflow_id VARCHAR(100),
    nodo_fallido VARCHAR(150),
    mensaje_error TEXT,
    fecha_fallo TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserción de Usuarios Semilla para Pruebas (Evita duplicados)
-- Nota: En producción los hashes reales se comparan o generan. Usaremos texto simulando hash para el flujo.
INSERT INTO usuarios (username, password_hash, rol, telegram_id)
VALUES 
('admin', '$2b$10$SimulatedAdminHashAaaaaaaa', 'administrador', 'TU_CHAT_ID_REAL'),
('vendedor1', '$2b$10$SimulatedVendedorHashBbbbb', 'vendedor', NULL)
ON CONFLICT (username) DO NOTHING;