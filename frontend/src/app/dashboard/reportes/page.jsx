"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import { Mail, ShieldAlert, ArrowLeft, FileText, Loader2, Send } from 'lucide-react';
import { getReporteMovimientosDiarios, dispararReporteCorreoManual, dispararReporteTelegramManual } from '@/app/dashboard/actions';
import Swal from 'sweetalert2';
import Link from 'next/link';

export default function ReportesPage() {
    const { user, loading } = useAuth();
    const [movimientos, setMovimientos] = useState([]);
    const [movimientosLoading, setMovimientosLoading] = useState(true);
    const [sendingReport, setSendingReport] = useState(false);
    const [sendingTelegram, setSendingTelegram] = useState(false);

    const loadMovimientos = async () => {
        try {
            setMovimientosLoading(true);
            const data = await getReporteMovimientosDiarios();
            console.log("=== REPORTE DIARIO RECIBIDO ===", data);
            setMovimientos(data || []);
        } catch (error) {
            console.error("Error cargando reporte diario:", error);
            setMovimientos([]);
        } finally {
            setMovimientosLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            loadMovimientos();
        }
    }, [user]);

    const handleSendTelegram = async () => {
        const result = await Swal.fire({
            title: 'Enviar a Telegram',
            html: `
                <div class="text-center space-y-2">
                    <p class="text-sm text-slate-300">¿Deseas enviar el reporte de movimientos al Telegram del Administrador?</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Enviar',
            cancelButtonText: 'Cancelar',
            customClass: {
                confirmButton: 'bg-sky-600 hover:bg-sky-500 text-white font-medium px-5 py-2.5 rounded-xl transition-all shadow-md mx-2 cursor-pointer',
                cancelButton: 'bg-slate-700 hover:bg-slate-600 text-white font-medium px-5 py-2.5 rounded-xl transition-all shadow-md mx-2 cursor-pointer'
            },
            buttonsStyling: false,
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                setSendingTelegram(true);
                Swal.fire({
                    title: 'Enviando...',
                    text: 'Por favor espere mientras se envía el reporte a Telegram',
                    allowOutsideClick: false,
                    background: '#1e293b',
                    color: '#fff',
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                const res = await dispararReporteTelegramManual();
                Swal.close();

                if (res && res.success) {
                    Swal.fire({
                        title: '¡Enviado!',
                        text: res.message || "¡Reporte enviado exitosamente a tu canal de Telegram!",
                        icon: 'success',
                        background: '#1e293b',
                        color: '#fff',
                        confirmButtonColor: '#0284c7'
                    });
                } else {
                    Swal.fire({
                        title: 'Error',
                        text: res?.message || "El servidor de n8n no pudo procesar el envío a Telegram.",
                        icon: 'error',
                        background: '#1e293b',
                        color: '#fff',
                        confirmButtonColor: '#0284c7'
                    });
                }
            } catch (error) {
                console.error("Error enviando reporte a Telegram:", error);
                Swal.fire({
                    title: 'Error',
                    text: "Error crítico de comunicación con el servidor.",
                    icon: 'error',
                    background: '#1e293b',
                    color: '#fff',
                    confirmButtonColor: '#0284c7'
                });
            } finally {
                setSendingTelegram(false);
            }
        }
    };

    const handleSendReport = async () => {
        const result = await Swal.fire({
            title: 'Enviar Reporte por Correo',
            html: `
                <div class="text-center space-y-2">
                    <p class="text-sm text-slate-300">¿Deseas enviar el reporte de movimientos diarios al correo del Administrador?</p>
                    <p class="text-xs text-slate-500 font-medium mt-2">(El reporte se despachará de forma automática a: sreyesr9@miumg.edu.gt)</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Enviar',
            cancelButtonText: 'Cancelar',
            customClass: {
                confirmButton: 'bg-sky-600 hover:bg-sky-500 text-white font-medium px-5 py-2.5 rounded-xl transition-all shadow-md mx-2 cursor-pointer',
                cancelButton: 'bg-slate-700 hover:bg-slate-600 text-white font-medium px-5 py-2.5 rounded-xl transition-all shadow-md mx-2 cursor-pointer'
            },
            buttonsStyling: false,
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                setSendingReport(true);
                Swal.fire({
                    title: 'Enviando...',
                    text: 'Por favor espere mientras se envía el reporte',
                    allowOutsideClick: false,
                    background: '#1e293b',
                    color: '#fff',
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                const res = await dispararReporteCorreoManual();
                Swal.close();

                if (res && res.success) {
                    Swal.fire({
                        title: '¡Enviado!',
                        text: res.message || "¡Reporte enviado exitosamente a tu bandeja de entrada!",
                        icon: 'success',
                        background: '#1e293b',
                        color: '#fff',
                        confirmButtonColor: '#0ea5e9'
                    });
                } else {
                    Swal.fire({
                        title: 'Error',
                        text: res?.message || "El servidor de automatización no pudo procesar el envío.",
                        icon: 'error',
                        background: '#1e293b',
                        color: '#fff',
                        confirmButtonColor: '#0ea5e9'
                    });
                }
            } catch (error) {
                console.error("Error enviando reporte:", error);
                Swal.fire({
                    title: 'Error',
                    text: "Error crítico de comunicación con el servidor.",
                    icon: 'error',
                    background: '#1e293b',
                    color: '#fff',
                    confirmButtonColor: '#0ea5e9'
                });
            } finally {
                setSendingReport(false);
            }
        }
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-technical-accent"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white p-6">
                <ShieldAlert className="w-16 h-16 text-rose-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Acceso Denegado</h2>
                <p className="text-slate-400 mb-6 text-center max-w-md">
                    Inicie sesión para acceder al reporte de operaciones.
                </p>
                <Link href="/login" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl text-sm font-medium transition-all shadow-lg flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Iniciar Sesión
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
                    <div className="max-w-5xl mx-auto space-y-8">

                        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <Link href="/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-slate-700/50">
                                    <ArrowLeft className="w-5 h-5" />
                                </Link>
                                <div>
                                    <h2 className="text-3xl font-bold text-white tracking-tight">Reporte Diario de Operaciones</h2>
                                    <p className="text-sm text-slate-400 mt-1">Visualiza los movimientos de inventario registrados el día de hoy</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={handleSendReport}
                                    disabled={sendingReport}
                                    className="bg-gradient-to-r from-technical-accent to-blue-600 hover:from-blue-500 hover:to-indigo-600 text-white font-medium px-5 py-3 rounded-xl transition-all shadow-lg hover:shadow-technical-accent/20 flex items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {sendingReport ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Loading...
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="w-4 h-4 mr-2" />
                                            Reportar por Correo
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={handleSendTelegram}
                                    disabled={sendingTelegram}
                                    className="bg-gradient-to-r from-sky-600 to-blue-500 hover:from-sky-500 hover:to-blue-600 text-white font-medium px-5 py-3 rounded-xl transition-all shadow-lg hover:shadow-sky-500/20 flex items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {sendingTelegram ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Loading...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4 mr-2" />
                                            Reportar por Telegram
                                        </>
                                    )}
                                </button>
                            </div>
                        </header>

                        {movimientosLoading ? (
                            <div className="py-20 flex justify-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-technical-accent"></div>
                            </div>
                        ) : (
                            <div className="glass-panel rounded-2xl flex flex-col overflow-hidden shadow-2xl">
                                <div className="p-5 border-b border-slate-700/50 bg-navy-800/30 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-white flex items-center">
                                        <FileText className="w-5 h-5 mr-2 text-technical-accent" />
                                        Movimientos del Día
                                    </h3>
                                    <span className="text-xs font-mono bg-slate-800 px-2.5 py-1 rounded-md text-slate-400">
                                        {new Date().toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="overflow-x-auto flex-1">
                                    <table className="w-full text-left text-sm text-slate-300">
                                        <thead className="text-xs text-slate-400 bg-slate-900/80 uppercase border-b border-slate-700/50">
                                            <tr>
                                                <th className="px-5 py-4 font-medium">ID</th>
                                                <th className="px-5 py-4 font-medium">Producto</th>
                                                <th className="px-5 py-4 font-medium">Operación</th>
                                                <th className="px-5 py-4 font-medium text-right">Cantidad</th>
                                                <th className="px-5 py-4 font-medium text-center">Usuario</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-700/30">
                                            {movimientos.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="px-5 py-16 text-center text-slate-500 font-medium">
                                                        No se registran movimientos el día de hoy
                                                    </td>
                                                </tr>
                                            ) : (
                                                movimientos.map((item, index) => {
                                                    const op = item.tipo_movimiento || item.operacion || 'Ingreso';
                                                    const opLower = op.toLowerCase();
                                                    const isIngress = opLower === 'ingreso' || opLower === 'devolución' || opLower === 'devolucion' || opLower.includes('+');

                                                    return (
                                                        <tr key={item.id || index} className="hover:bg-slate-800/30 transition-colors">
                                                            <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{item.id}</td>
                                                            <td className="px-5 py-3.5">
                                                                <p className="font-semibold text-slate-200">{item.producto_nombre || item.producto}</p>
                                                            </td>
                                                            <td className="px-5 py-3.5">
                                                                <span className={`px-2 py-1 rounded text-xs font-medium uppercase ${isIngress
                                                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                                                    }`}>
                                                                    {op}
                                                                </span>
                                                            </td>
                                                            <td className={`px-5 py-3.5 text-right font-mono font-bold ${isIngress ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                                {isIngress ? '+' : '-'}{item.cantidad}
                                                            </td>
                                                            <td className="px-5 py-3.5 text-center font-medium text-slate-300">
                                                                {item.usuario_ejecutor || item.usuario || 'N/A'}
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
