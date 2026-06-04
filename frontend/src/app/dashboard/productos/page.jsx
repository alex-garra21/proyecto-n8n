"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import Sidebar from '@/components/dashboard/Sidebar';
import { PlusCircle, ShieldAlert, ArrowLeft } from 'lucide-react';
import { crearProductoAction, getDashboardData } from '../actions';
import Link from 'next/link';
import CatalogTable from '@/components/dashboard/CatalogTable';

export default function ProductosPage() {
    const { user, loading } = useAuth();
    const [nombre, setNombre] = useState('');
    const [stock, setStock] = useState('');
    const [precio, setPrecio] = useState('');
    const [creating, setCreating] = useState(false);

    const [productos, setProductos] = useState([]);
    const [productosLoading, setProductosLoading] = useState(true);

    const loadProductos = async () => {
        try {
            setProductosLoading(true);
            const resultado = await getDashboardData();
            
            console.log("=== DATOS CAPTURADOS POR EL CLIENTE ===", resultado);
            console.log("¿Es un Arreglo?:", Array.isArray(resultado));

            if (Array.isArray(resultado)) {
                setProductos(resultado);
            } else if (resultado && Array.isArray(resultado.data)) {
                setProductos(resultado.data);
            } else if (resultado && typeof resultado === 'object') {
                const filas = resultado.rows || resultado.productos || [];
                if (Array.isArray(filas) && filas.length > 0) {
                    setProductos(filas);
                } else if (resultado.id) {
                    setProductos([resultado]);
                }
            } else {
                setProductos([]);
            }
        } catch (error) {
            console.error("Error en la carga:", error);
            setProductos([]);
        } finally {
            setProductosLoading(false);
        }
    };

    useEffect(() => {
        async function cargarInfo() {
            try {
                const resultado = await getDashboardData();
                
                // LOG DE CONTROL PARA INSPECCIÓN EN EL NAVEGADOR (F12)
                console.log("=== DATOS CAPTURADOS POR EL CLIENTE ===", resultado);
                console.log("¿Es un Arreglo?:", Array.isArray(resultado));

                // Forzar la extracción correcta
                if (Array.isArray(resultado)) {
                    setProductos(resultado);
                } else if (resultado && Array.isArray(resultado.data)) {
                    setProductos(resultado.data);
                } else if (resultado && typeof resultado === 'object') {
                    // Si accidentalmente se lee un objeto, veamos sus llaves antes de asumir un solo id
                    const filas = resultado.rows || resultado.productos || [];
                    if (Array.isArray(filas) && filas.length > 0) {
                        setProductos(filas);
                    } else if (resultado.id) {
                        setProductos([resultado]);
                    }
                } else {
                    setProductos([]);
                }
            } catch (error) {
                console.error("Error en la carga:", error);
                setProductos([]);
            } finally {
                setProductosLoading(false);
            }
        }
        cargarInfo();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nombre || !stock || !precio) {
            Swal.fire({
                title: 'Campos Incompletos',
                text: 'Por favor complete todos los campos.',
                icon: 'warning',
                background: '#1e293b',
                color: '#fff'
            });
            return;
        }

        try {
            setCreating(true);
            const res = await crearProductoAction(nombre, stock, precio);

            if (res && (res.success || res.success === 'true')) {
                Swal.fire({
                    title: 'Producto Creado',
                    text: res.message || 'El producto ha sido añadido correctamente al catálogo.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff'
                });
                setNombre('');
                setStock('');
                setPrecio('');
                await loadProductos();
            } else {
                throw new Error(res.message || "Error al crear el producto");
            }
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: error.message || 'No se pudo crear el producto.',
                icon: 'error',
                background: '#1e293b',
                color: '#fff'
            });
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-technical-accent"></div>
            </div>
        );
    }

    const isAdmin = user?.role === 'admin' || user?.role === 'administrador';

    if (!user || !isAdmin) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white p-6">
                <ShieldAlert className="w-16 h-16 text-rose-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Acceso Denegado</h2>
                <p className="text-slate-400 mb-6 text-center max-w-md">
                    No tiene permisos suficientes para acceder a la gestión de productos.
                </p>
                <Link href="/dashboard" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Volver al Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="h-screen flex overflow-hidden bg-slate-900 relative text-slate-100 font-sans">
            {/* Ambient Background */}
            <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-technical-accent/5 rounded-full blur-[150px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-[20%] w-[30rem] h-[30rem] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none"></div>

            <Sidebar />

            <main className="flex-1 flex flex-col overflow-hidden relative z-10">
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-4xl mx-auto space-y-8">
                        
                        <header className="flex items-center gap-4">
                            <Link href="/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-slate-700/50">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div>
                                <h2 className="text-3xl font-bold text-white tracking-tight">Gestión de Productos</h2>
                                <p className="text-sm text-slate-400 mt-1">Añade y gestiona productos del catálogo del inventario</p>
                            </div>
                        </header>

                        <div className="glass-panel rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50"></div>
                            
                            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                                <PlusCircle className="w-6 h-6 mr-3 text-emerald-400" />
                                Crear Nuevo Producto
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Nombre del Producto</label>
                                    <input 
                                        type="text" 
                                        value={nombre} 
                                        onChange={(e) => setNombre(e.target.value)} 
                                        required 
                                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white placeholder-slate-500" 
                                        placeholder="Ej. Resistor 10k"
                                    />
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-2">Cantidad Inicial (Stock)</label>
                                        <input 
                                            type="number" 
                                            value={stock} 
                                            onChange={(e) => setStock(e.target.value)} 
                                            required 
                                            min="0"
                                            className="w-full px-4 py-3 bg-slate-950/20 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white placeholder-slate-500" 
                                            placeholder="Ej. 100"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-2">Precio Unitario (Q.)</label>
                                        <input 
                                            type="number" 
                                            step="0.01"
                                            value={precio} 
                                            onChange={(e) => setPrecio(e.target.value)} 
                                            required 
                                            min="0"
                                            className="w-full px-4 py-3 bg-slate-950/20 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white placeholder-slate-500" 
                                            placeholder="Ej. 2.50"
                                        />
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={creating}
                                    className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center"
                                >
                                    {creating ? (
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : 'Registrar Producto'}
                                </button>
                            </form>
                        </div>

                        {productosLoading ? (
                            <div className="py-12 flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-technical-accent"></div>
                            </div>
                        ) : (
                            <CatalogTable productos={productos} reloadData={loadProductos} />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
