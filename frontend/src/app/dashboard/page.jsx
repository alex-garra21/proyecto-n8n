"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import { getDashboardData } from './actions';

import Sidebar from '@/components/dashboard/Sidebar';
import MetricsCards from '@/components/dashboard/MetricsCards';
import FormsPanel from '@/components/dashboard/FormsPanel';
import KardexTable from '@/components/dashboard/KardexTable';
import InventoryChart from '@/components/dashboard/InventoryChart';

import { exportarCSV, exportarPDF, enviarReporteCorreo, enviarReporteTelegram } from '@/utils/exports';
import { Download, FileText, Mail, Send } from 'lucide-react';

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const [productos, setProductos] = useState([]);
    const [kardex, setKardex] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [totalValue, setTotalValue] = useState(0);
    const [dataLoading, setDataLoading] = useState(true);

    const loadData = async () => {
        try {
            setDataLoading(true);
            const resultado = await getDashboardData();
            
            console.log("=== DATOS CAPTURADOS POR EL CLIENTE ===", resultado);
            console.log("¿Es un Arreglo?:", Array.isArray(resultado));

            if (Array.isArray(resultado)) {
                setProductos(resultado);
                setKardex([]);
            } else if (resultado && Array.isArray(resultado.data)) {
                setProductos(resultado.data);
                setKardex([]);
            } else if (resultado && typeof resultado === 'object') {
                const filas = resultado.rows || resultado.productos || [];
                if (Array.isArray(filas) && filas.length > 0) {
                    setProductos(filas);
                    setKardex(resultado.kardex || []);
                } else if (resultado.id) {
                    setProductos([resultado]);
                    setKardex([]);
                } else {
                    setProductos([]);
                    setKardex([]);
                }
            } else {
                setProductos([]);
                setKardex([]);
            }
        } catch (error) {
            console.error("Error loading dashboard data:", error);
            setProductos([]);
            setKardex([]);
            Swal.fire({
                icon: 'error',
                title: 'Error de Conexión',
                text: 'No se pudo cargar la información del servidor',
                background: '#1e293b',
                color: '#fff'
            });
        } finally {
            setDataLoading(false);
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
                    setKardex([]);
                } else if (resultado && Array.isArray(resultado.data)) {
                    setProductos(resultado.data);
                    setKardex([]);
                } else if (resultado && typeof resultado === 'object') {
                    // Si accidentalmente se lee un objeto, veamos sus llaves antes de asumir un solo id
                    const filas = resultado.rows || resultado.productos || [];
                    if (Array.isArray(filas) && filas.length > 0) {
                        setProductos(filas);
                        setKardex(resultado.kardex || []);
                    } else if (resultado.id) {
                        setProductos([resultado]);
                        setKardex([]);
                    }
                } else {
                    setProductos([]);
                    setKardex([]);
                }
            } catch (error) {
                console.error("Error en la carga:", error);
                setProductos([]);
                setKardex([]);
            } finally {
                setDataLoading(false);
            }
        }
        cargarInfo();
    }, []);

    useEffect(() => {
        const items = productos.reduce((sum, p) => sum + parseInt(p.stock || 0), 0);
        const value = productos.reduce((sum, p) => sum + (parseInt(p.stock || 0) * parseFloat(p.precio || 0)), 0);
        setTotalItems(items);
        setTotalValue(value);
    }, [productos]);

    if (loading || !user) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-technical-accent"></div>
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
                    <div className="max-w-7xl mx-auto space-y-8">
                        
                        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-3xl font-bold text-white tracking-tight">Visión General</h2>
                                <p className="text-sm text-slate-400 mt-1">Monitorea y gestiona el inventario de electrónica</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button onClick={() => exportarCSV(productos)} className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                                    <Download className="w-4 h-4 mr-2 text-slate-400" />
                                    Descargar CSV
                                </button>
                                <button onClick={() => exportarPDF(productos)} className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                                    <FileText className="w-4 h-4 mr-2 text-rose-400" />
                                    Exportar PDF
                                </button>
                                <button onClick={enviarReporteCorreo} className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                                    <Mail className="w-4 h-4 mr-2 text-technical-accent" />
                                    Reporte a Correo
                                </button>
                                <button onClick={enviarReporteTelegram} className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                                    <Send className="w-4 h-4 mr-2 text-sky-400" />
                                    Reporte a Telegram
                                </button>
                            </div>
                        </header>

                        {dataLoading ? (
                            <div className="py-20 flex justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-technical-accent"></div>
                            </div>
                        ) : (
                            <>
                                <MetricsCards totalItems={totalItems} totalValue={totalValue} />

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    <div className="lg:col-span-1">
                                        <FormsPanel productos={productos} reloadData={loadData} />
                                    </div>
                                    <div className="lg:col-span-2 space-y-6 pb-8">
                                        <InventoryChart productos={productos} />
                                        <KardexTable kardex={kardex} />
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
