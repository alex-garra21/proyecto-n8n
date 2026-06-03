'use server';

/**
 * Trae la información base del catálogo y KPIs
 */
export async function getDashboardData() {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/dashboard-inventario', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ action: 'get_dashboard_data' }),
            cache: 'no-store'
        });

        if (!response.ok) return [];
        const textData = await response.text();
        if (!textData.trim()) return [];

        const data = JSON.parse(textData.trim());
        console.log("=== DATOS REALES DESDE N8N ===", data);
        return data;
    } catch (error) {
        console.error("Error leyendo dashboard en servidor:", error);
        return [];
    }
}

/**
 * Registra un movimiento de stock (Ingreso, Devolución, Venta, Merma)
 */
export async function registrarMovimientoAction(productoId, cantidad, tipoOperacion) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/movimientos/inventario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: tipoOperacion, // Pasa el valor numérico dinámico directo
                producto_id: productoId,
                cantidad: parseInt(cantidad)
            }),
            cache: 'no-store'
        });
        const text = await response.text();
        return text ? JSON.parse(text) : { success: false, message: "Respuesta vacía de n8n." };
    } catch (error) {
        console.error("Error en registrarMovimientoAction:", error);
        return { success: false, message: "Error de comunicación con el servidor de stock." };
    }
}

/**
 * [RUTA 3] Crea un nuevo usuario / vendedor en el sistema
 */
export async function crearUsuarioAction(username, password) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/productos/abm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 3, // ESTÁNDAR: Canal 3 para Usuarios
                username: username,
                password: password,
                rol: 'vendedor'
            }),
            cache: 'no-store'
        });
        const text = await response.text();
        return text ? JSON.parse(text) : { success: false, message: "Respuesta vacía de n8n." };
    } catch (error) {
        console.error("Error en crearUsuarioAction:", error);
        return { success: false, message: "Error de comunicación con el servidor ABM." };
    }
}

/**
 * [RUTA 0] Crea un nuevo producto de forma manual
 */
export async function crearProductoAction(nombre, stock, precio) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/productos/abm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
            },
            body: JSON.stringify({
                action: 0, // ESTÁNDAR: Canal 0 para Crear Producto
                nombre: nombre,
                stock: parseInt(stock),
                precio: parseFloat(precio)
            }),
            cache: 'no-store'
        });

        const textData = await response.text();
        if (!textData.trim()) {
            return { success: false, message: "El servidor de automatización procesó el query pero devolvió un cuerpo vacío." };
        }

        return JSON.parse(textData.trim());
    } catch (error) {
        console.error("Error en crearProductoAction:", error);
        return { success: false, message: "Error crítico de comunicación con el servidor backend." };
    }
}

/**
 * [RUTA 1] Edita un producto existente
 */
export async function editarProductoAction(id, datos, username) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/productos/abm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
            },
            body: JSON.stringify({
                action: 1, // ESTÁNDAR: Canal 1 para Modificar Metadatos
                producto_id: id,
                datos: {
                    nombre: datos.nombre,
                    categoria: datos.categoria,
                    precio: parseFloat(datos.precio),
                    stock_minimo: parseInt(datos.stock_minimo)
                },
                usuario_ejecutor: username
            }),
            cache: 'no-store'
        });

        const textData = await response.text();
        if (!textData.trim()) {
            return { success: false, message: "Respuesta vacía del servidor." };
        }
        return JSON.parse(textData.trim());
    } catch (error) {
        console.error("Error en editarProductoAction:", error);
        return { success: false, message: "Error al comunicar con el servidor." };
    }
}

/**
 * [RUTA 2] Elimina un producto
 */
export async function eliminarProductoAction(id, username) {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/productos/abm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
            },
            body: JSON.stringify({
                action: 2, // ESTÁNDAR: Canal 2 para Eliminar
                producto_id: id,
                usuario_ejecutor: username
            }),
            cache: 'no-store'
        });

        const textData = await response.text();
        if (!textData.trim()) {
            return { success: false, message: "Respuesta vacía del servidor." };
        }
        return JSON.parse(textData.trim());
    } catch (error) {
        console.error("Error en eliminarProductoAction:", error);
        return { success: false, message: "Error al comunicar con el servidor." };
    }
}