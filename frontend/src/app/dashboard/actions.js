'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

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
export async function registrarMovimientoAction(productoId, cantidad, tipoOperacion, username = 'Juan') {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/movimientos/inventario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: Number(tipoOperacion),         // Forzar a número puro (ej. 2)
                producto_id: Number(productoId),       // Forzar a número puro (ej. 6)
                cantidad: Number(cantidad),             // Asegurar número puro (ej. 1)
                usuario_ejecutor: username
            }),
            cache: 'no-store'
        });
        const text = await response.text();
        return text ? JSON.parse(text) : { success: false, message: "Respuesta vacía." };
    } catch (error) {
        console.error("Error en registrarMovimientoAction:", error);
        return { success: false, message: "Error de comunicación." };
    }
}

/**
 * [RUTA 3] Crea un nuevo usuario / vendedor en el sistema
 */
export async function crearUsuarioAction(username, password) {
    try {
        // Generamos el hash con 8 salt rounds para que coincida con el estándar
        const saltRounds = 8;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const response = await fetch('http://127.0.0.1:5678/webhook/productos/abm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 3, // Canal de creación de usuarios
                username: username,
                password: hashedPassword, // Hash seguro
                rol: 'vendedor'
            }),
            cache: 'no-store'
        });

        const text = await response.text();
        const resultado = text ? JSON.parse(text) : { success: false, message: "Respuesta vacía." };

        // 🚀 INGENIERÍA: Forzamos a Next.js a destruir el caché de la vista de usuarios
        // para que vaya a traer el listado actualizado en tiempo real con Juan y Alex.
        revalidatePath('/dashboard/usuarios');

        return resultado;
    } catch (error) {
        console.error("Error en crearUsuarioAction:", error);
        return { success: false, message: "Error de comunicación." };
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

/**
 * [REPORTES] Trae el listado de movimientos filtrados para el día de hoy
 */
export async function getReporteMovimientosDiarios() {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/reportes/movimientos-diarios', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            cache: 'no-store' // Forzamos lectura en vivo para ver los cambios del día
        });

        if (!response.ok) return [];
        const textData = await response.text();
        if (!textData.trim()) return [];

        const data = JSON.parse(textData.trim());
        // Retornamos el arreglo que estructuramos en el nodo Code de n8n
        return data.movimientos || [];
    } catch (error) {
        console.error("Error leyendo reporte diario en servidor:", error);
        return [];
    }
}

/**
 * [REPORTES] Dispara manualmente el envío del correo con la auditoría del día
 */
export async function dispararReporteCorreoManual() {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/reportes/enviar-correo-manual', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'send_email_manual' }),
            cache: 'no-store'
        });

        if (!response.ok) {
            return { success: false, message: "El servidor de automatización no pudo procesar el envío." };
        }
        return { success: true, message: "¡Reporte enviado exitosamente a tu bandeja de entrada!" };
    } catch (error) {
        console.error("Error en dispararReporteCorreoManual:", error);
        return { success: false, message: "Error crítico de comunicación con el servidor." };
    }
}

/**
 * [REPORTES] Dispara manualmente el envío del reporte analítico a Telegram 🚀
 */
export async function dispararReporteTelegramManual() {
    try {
        const response = await fetch('http://127.0.0.1:5678/webhook/reportes/enviar-telegram-manual', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'send_telegram_manual' }),
            cache: 'no-store'
        });

        if (!response.ok) {
            return { success: false, message: "El servidor de n8n no pudo procesar el envío a Telegram." };
        }
        return { success: true, message: "¡Reporte enviado exitosamente a tu canal de Telegram!" };
    } catch (error) {
        console.error("Error en dispararReporteTelegramManual:", error);
        return { success: false, message: "Error crítico de comunicación con el servidor de automatización." };
    }
}