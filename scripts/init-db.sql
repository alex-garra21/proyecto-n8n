-- Tabla para el catálogo de inventario
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(50),
    stock INTEGER DEFAULT 0,
    precio DECIMAL(10, 2) DEFAULT 0.00,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla obligatoria para el manejo de errores (Try/Catch)
CREATE TABLE IF NOT EXISTS auditoria_errores (
    id SERIAL PRIMARY KEY,
    workflow_id VARCHAR(100),
    nodo_fallido VARCHAR(150),
    mensaje_error TEXT,
    fecha_fallo TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);