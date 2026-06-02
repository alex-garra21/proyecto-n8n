// Constants
const N8N_ENDPOINTS = {
    DASHBOARD: 'http://localhost:5678/webhook/dashboard-inventario',
    TRANSACCION: 'http://localhost:5678/webhook/transaccion'
};

let currentRole = null;
let currentUsername = null;
let chartInstance = null;
let productosActuales = [];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const isLogin = document.getElementById('loginForm') !== null;
    if (isLogin) {
        initLogin();
    } else {
        initDashboard();
    }
});

// --- SweetAlert2 Wrapper ---
function showAlert(title, text, icon = 'info') {
    return Swal.fire({
        title,
        text,
        icon,
        background: '#1e293b',
        color: '#f8fafc',
        confirmButtonColor: '#0ea5e9'
    });
}

// --- Login Logic ---
function initLogin() {
    const loginForm = document.getElementById('loginForm');

    // Si ya hay sesión, redirigir
    if (localStorage.getItem('user_role') && localStorage.getItem('username')) {
        window.location.href = 'dashboard.html';
        return;
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value; // Contraseña raw que procesará n8n

        if (!username || !password) {
            showAlert('Campos vacíos', 'Por favor, llena todos los campos para continuar.', 'warning');
            return;
        }

        try {
            // Mostrar loader estético de SweetAlert2 mientras n8n responde
            Swal.fire({
                title: 'Autenticando...',
                text: 'Verificando credenciales en el servidor local',
                allowOutsideClick: false,
                background: '#1e293b',
                color: '#f8fafc',
                didOpen: () => { Swal.showLoading(); }
            });

            // Petición POST directa al motor transaccional que tienes en pantalla
            const response = await fetch(N8N_ENDPOINTS.TRANSACCION, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accion: 'login', // El switch de n8n puede procesar esto o lo puedes validar en una consulta directa
                    nuevo_usuario: username, // Mapeado a tus variables del JSON
                    clave: password
                })
            });

            if (!response.ok) {
                throw new Error('Error en la conexión o credenciales inválidas');
            }

            const data = await response.json();

            // Si tu flujo de n8n valida exitosamente y devuelve el rol (ej: administrador o vendedor)
            // Guardamos en el localStorage para aplicar el RBAC en el dashboard
            localStorage.setItem('user_role', data.rol || 'vendedor');
            localStorage.setItem('username', username);

            Swal.fire({
                icon: 'success',
                title: '¡Acceso Concedido!',
                text: `Bienvenido al sistema, ${username}`,
                background: '#1e293b',
                color: '#f8fafc',
                timer: 1500,
                showConfirmButton: false
            }).then(() => {
                // Redirección directa al ecosistema del dashboard
                window.location.href = 'dashboard.html';
            });

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Fallo de Inicio de Sesión',
                text: 'No se pudo validar el usuario. Verifica tu contraseña o la conexión con n8n.',
                background: '#1e293b',
                color: '#f8fafc'
            });
        }
    });
}

// --- Dashboard Logic ---
function initDashboard() {
    currentRole = localStorage.getItem('user_role');
    currentUsername = localStorage.getItem('username');

    if (!currentRole) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('userNameDisplay').textContent = currentUsername || 'Usuario';
    document.getElementById('userRoleDisplay').textContent = currentRole;
    document.getElementById('userInitial').textContent = (currentUsername || 'U').charAt(0).toUpperCase();

    applyRolePermissions();
    cargarDashboard();
    setupForms();
}

function applyRolePermissions() {
    if (currentRole === 'vendedor') {
        // Ocultar elementos admin
        const adminElements = document.querySelectorAll('.admin-only');
        adminElements.forEach(el => el.style.display = 'none');

        // Bloquear ingreso
        const opcionIngreso = document.getElementById('opcionIngreso');
        if (opcionIngreso) {
            opcionIngreso.disabled = true;
            opcionIngreso.textContent = 'Ingreso (Bloqueado para vendedor)';
        }
    }
}

function logout() {
    localStorage.removeItem('user_role');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

function toggleElement(id) {
    const el = document.getElementById(id);
    el.classList.toggle('hidden');
}

// --- Fetch Data ---
async function cargarDashboard() {
    try {
        const res = await fetch(`${API_BASE}/dashboard-inventario`);
        if (!res.ok) throw new Error('Network error');

        const data = await res.json();
        /* Estructura esperada (Mock):
           { 
             productos: [], 
             kardex: [], 
             metricas: { total_articulos: 0, valor_total: 0 } 
           }
        */

        productosActuales = data.productos || [];
        renderCatalog(productosActuales);
        renderKardex(data.kardex || []);

        if (currentRole === 'admin') {
            document.getElementById('metricTotal').textContent = data.metricas?.total_articulos || 0;
            document.getElementById('metricValue').textContent = `Q. ${(data.metricas?.valor_total || 0).toLocaleString()}`;
        }

        updateSelects(productosActuales);
        renderChart(productosActuales);

    } catch (error) {
        console.error("Error cargando dashboard", error);
        showAlert('Error de Conexión', 'No se pudo establecer comunicación con el servidor de inventario. Por favor, asegúrese de que el contenedor de n8n esté corriendo en Docker.', 'error');
    }
}

// --- Renders ---
function renderCatalog(productos) {
    const tbody = document.getElementById('catalogoBody');
    tbody.innerHTML = '';

    if (productos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-5 py-8 text-center text-slate-500">No hay productos.</td></tr>';
        return;
    }

    productos.forEach(p => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/50 transition-colors group';
        const isCritical = p.stock <= p.stock_minimo;
        const stockClass = isCritical ? 'text-rose-400 font-bold' : 'text-slate-300';

        let html = `
            <td class="px-5 py-4 whitespace-nowrap">#${p.id}</td>
            <td class="px-5 py-4 font-medium text-white">${p.nombre} <br><span class="text-xs text-slate-500 font-normal">${p.categoria}</span></td>
            <td class="px-5 py-4 ${stockClass}">${p.stock} <span class="text-xs text-slate-500 font-normal">(Mín: ${p.stock_minimo})</span></td>
            <td class="px-5 py-4">Q. ${p.precio.toLocaleString()}</td>
        `;

        if (currentRole === 'admin') {
            html += `
            <td class="px-5 py-4 text-center admin-only">
                <button onclick="editarProducto(${p.id})" class="p-1.5 text-slate-400 hover:text-technical-accent transition-colors" title="Editar"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg></button>
                <button onclick="eliminarProducto(${p.id})" class="p-1.5 text-slate-400 hover:text-rose-400 transition-colors" title="Eliminar"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
            </td>`;
        } else {
            html += `<td class="admin-only" style="display:none;"></td>`;
        }

        tr.innerHTML = html;
        tbody.appendChild(tr);
    });
}

function renderKardex(kardex) {
    const tbody = document.getElementById('kardexBody');
    tbody.innerHTML = '';

    if (kardex.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-5 py-8 text-center text-slate-500">Sin movimientos recientes.</td></tr>';
        return;
    }

    kardex.forEach(k => {
        const typeColor = k.tipo === 'ingreso' ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10';
        const typeIcon = k.tipo === 'ingreso' ? '+' : '-';

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/50 transition-colors';
        tr.innerHTML = `
            <td class="px-5 py-3 whitespace-nowrap text-slate-400">${k.fecha}</td>
            <td class="px-5 py-3 text-white">${k.producto}</td>
            <td class="px-5 py-3"><span class="px-2.5 py-1 rounded-md text-xs font-semibold ${typeColor}">${k.tipo.toUpperCase()}</span></td>
            <td class="px-5 py-3 text-right font-medium text-white">${typeIcon}${k.cantidad}</td>
        `;
        tbody.appendChild(tr);
    });
}

function updateSelects(productos) {
    const movSelect = document.getElementById('movProducto');
    movSelect.innerHTML = '<option value="" disabled selected>Seleccione un producto</option>';
    productos.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = `${p.nombre} (Stock: ${p.stock})`;
        movSelect.appendChild(option);
    });
}

function renderChart(productos) {
    const ctx = document.getElementById('criticalProductsChart');
    if (!ctx) return;

    if (chartInstance) chartInstance.destroy();

    const criticos = productos.filter(p => p.stock <= p.stock_minimo);
    const labels = criticos.map(p => p.nombre);
    const dataStock = criticos.map(p => p.stock);
    const dataMinimo = criticos.map(p => p.stock_minimo);

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Stock Actual',
                    data: dataStock,
                    backgroundColor: 'rgba(244, 63, 94, 0.7)', // rose-500
                    borderColor: 'rgb(244, 63, 94)',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: 'Stock Mínimo',
                    data: dataMinimo,
                    backgroundColor: 'rgba(56, 189, 248, 0.4)', // sky-400
                    borderColor: 'rgb(56, 189, 248)',
                    borderWidth: 1,
                    borderRadius: 4,
                    type: 'line'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#cbd5e1' } }
            },
            scales: {
                y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                x: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// --- Forms Setup ---
function setupForms() {
    document.getElementById('movimientoForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            producto_id: document.getElementById('movProducto').value,
            tipo: document.getElementById('movTipo').value,
            cantidad: document.getElementById('movCantidad').value
        };

        try {
            const res = await fetch(`${API_BASE}/transaccion`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showAlert('Éxito', 'Movimiento registrado correctamente', 'success');
                e.target.reset();
                cargarDashboard();
            } else throw new Error();
        } catch (err) {
            showAlert('Error', 'No se pudo registrar el movimiento', 'error');
        }
    });

    document.getElementById('altaProductoForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            nombre: document.getElementById('altaNombre').value,
            categoria: document.getElementById('altaCategoria').value,
            precio: document.getElementById('altaPrecio').value,
            stock_minimo: document.getElementById('altaMinimo').value
        };

        try {
            const res = await fetch(`${API_BASE}/producto`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showAlert('Éxito', 'Producto creado exitosamente', 'success');
                e.target.reset();
                toggleElement('altaFormContainer');
                cargarDashboard();
            } else throw new Error();
        } catch (err) {
            showAlert('Error', 'No se pudo crear el producto', 'error');
        }
    });

    document.getElementById('gestionPersonalForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            accion: 'configuracion',
            nuevo_usuario: document.getElementById('nuevoUsername').value,
            clave: document.getElementById('nuevaClave').value,
            nuevo_rol: document.getElementById('nuevoRol').value,
            usuario_ejecutor: currentUsername
        };

        try {
            const res = await fetch(`${API_BASE}/transaccion`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                showAlert('Éxito', 'Usuario creado o actualizado correctamente', 'success');
                e.target.reset();
                toggleElement('gestionPersonalContainer');
            } else throw new Error();
        } catch (err) {
            showAlert('Error', 'No se pudo procesar la solicitud de gestión de personal', 'error');
        }
    });
}

// --- Actions ---
function editarProducto(id) {
    const producto = productosActuales.find(p => p.id === id);
    if (!producto) return;

    Swal.fire({
        title: 'Editar Producto',
        html: `
            <div class="space-y-4 text-left">
                <div>
                    <label class="block text-sm font-medium text-slate-300 mb-1">Nombre</label>
                    <input id="swal-nombre" class="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:border-technical-accent focus:ring-1 focus:ring-technical-accent" value="${producto.nombre}">
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-300 mb-1">Categoría</label>
                    <input id="swal-categoria" class="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:border-technical-accent focus:ring-1 focus:ring-technical-accent" value="${producto.categoria}">
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-300 mb-1">Precio (Q.)</label>
                    <input id="swal-precio" type="number" step="0.01" class="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:border-technical-accent focus:ring-1 focus:ring-technical-accent" value="${producto.precio}">
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-300 mb-1">Stock Mínimo</label>
                    <input id="swal-minimo" type="number" class="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white text-sm focus:border-technical-accent focus:ring-1 focus:ring-technical-accent" value="${producto.stock_minimo}">
                </div>
            </div>
        `,
        background: '#1e293b',
        color: '#f8fafc',
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#0ea5e9',
        preConfirm: () => {
            return {
                nombre: document.getElementById('swal-nombre').value,
                categoria: document.getElementById('swal-categoria').value,
                precio: document.getElementById('swal-precio').value,
                minimo: document.getElementById('swal-minimo').value
            }
        }
    }).then(async (result) => {
        if (result.isConfirmed) {
            const data = {
                accion: 'editar',
                producto_id: id,
                nombre: result.value.nombre,
                categoria: result.value.categoria,
                precio: parseFloat(result.value.precio),
                stock_minimo: parseInt(result.value.minimo),
                usuario_ejecutor: localStorage.getItem('username')
            };

            try {
                const res = await fetch(`${API_BASE}/transaccion`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    showAlert('Actualizado', 'El producto ha sido modificado exitosamente.', 'success');
                    cargarDashboard();
                } else {
                    throw new Error('Error en el servidor');
                }
            } catch (error) {
                showAlert('Error', 'No se pudo actualizar el producto.', 'error');
            }
        }
    });
}

function eliminarProducto(id) {
    Swal.fire({
        title: '¿Eliminar producto?',
        text: "Esta acción no se puede deshacer.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#3b82f6',
        confirmButtonText: 'Sí, eliminar',
        background: '#1e293b',
        color: '#f8fafc'
    }).then(async (result) => {
        if (result.isConfirmed) {
            const data = {
                accion: 'eliminacion',
                producto_id: id,
                usuario_ejecutor: localStorage.getItem('username')
            };

            try {
                const res = await fetch(`${API_BASE}/transaccion`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    showAlert('Eliminado', 'El producto ha sido eliminado.', 'success');
                    cargarDashboard();
                } else {
                    throw new Error('Error en el servidor');
                }
            } catch (error) {
                showAlert('Error', 'No se pudo eliminar el producto.', 'error');
            }
        }
    });
}

// --- Exports ---
function exportarCSV() {
    if (productosActuales.length === 0) return showAlert('Aviso', 'No hay datos para exportar', 'warning');

    let csv = 'ID,Nombre,Categoria,Stock,StockMinimo,Precio\n';
    productosActuales.forEach(p => {
        csv += `${p.id},"${p.nombre}","${p.categoria}",${p.stock},${p.stock_minimo},${p.precio}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'inventario.csv');
    a.click();
    showAlert('Descargado', 'CSV generado exitosamente', 'success');
}

function exportarPDF() {
    if (productosActuales.length === 0) return showAlert('Aviso', 'No hay datos para exportar', 'warning');

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Reporte de Inventario", 14, 15);

    const tableData = productosActuales.map(p => [
        p.id,
        p.nombre,
        p.categoria,
        p.stock.toString(),
        `Q. ${p.precio}`
    ]);

    doc.autoTable({
        startY: 25,
        head: [['ID', 'Producto', 'Categoría', 'Stock', 'Precio']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [14, 165, 233] } // technical-accent color
    });

    doc.save('reporte_inventario.pdf');
    showAlert('Generado', 'PDF exportado correctamente', 'success');
}

async function enviarReporteCorreo() {
    try {
        const res = await fetch(`${API_BASE}/reportes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ peticion: 'enviar_reporte' })
        });
        if (res.ok) {
            showAlert('Enviado', 'Reporte enviado al correo correctamente', 'success');
        } else {
            throw new Error();
        }
    } catch (err) {
        showAlert('Error', 'No se pudo enviar el reporte por correo', 'error');
    }
}
