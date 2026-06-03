export const N8N_ENDPOINTS = {
    login: process.env.NEXT_PUBLIC_N8N_LOGIN || 'http://127.0.0.1:5678/webhook/auth/login',
    dashboard: process.env.NEXT_PUBLIC_N8N_DASHBOARD || 'http://127.0.0.1:5678/webhook/dashboard-inventario',
    stock: process.env.NEXT_PUBLIC_N8N_STOCK || 'http://127.0.0.1:5678/webhook/inventario',
    abm: process.env.NEXT_PUBLIC_N8N_ABM || 'http://127.0.0.1:5678/webhook/productos/abm'
};
