"use client";

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import Sidebar from '@/components/dashboard/Sidebar';
import { UserPlus, ShieldAlert, ArrowLeft } from 'lucide-react';
import { crearUsuarioAction } from '../actions';
import Link from 'next/link';

export default function UsuariosPage() {
    const { user, loading } = useAuth();
    const [nuevoUsername, setNuevoUsername] = useState('');
    const [nuevaClave, setNuevaClave] = useState('');
    const [creating, setCreating] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nuevoUsername || !nuevaClave) {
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
            const res = await crearUsuarioAction(nuevoUsername, nuevaClave);

            if (res && (res.success || res.success === 'true')) {
                Swal.fire({
                    title: 'Usuario Creado',
                    text: res.message || 'El vendedor ha sido registrado correctamente.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff'
                });
                setNuevoUsername('');
                setNuevaClave('');
            } else {
                throw new Error(res.message || "Error al crear el usuario");
            }
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: error.message || 'No se pudo registrar el usuario.',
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

    if (!user || (user.role !== 'administrador' && user.role !== 'admin')) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white p-6">
                <ShieldAlert className="w-16 h-16 text-rose-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Acceso Denegado</h2>
                <p className="text-slate-400 mb-6 text-center max-w-md">
                    No tiene permisos suficientes para acceder a la gestión de usuarios.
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
                    <div className="max-w-2xl mx-auto space-y-8">
                        
                        <header className="flex items-center gap-4">
                            <Link href="/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-slate-700/50">
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            <div>
                                <h2 className="text-3xl font-bold text-white tracking-tight">Gestión de Usuarios</h2>
                                <p className="text-sm text-slate-400 mt-1">Registra nuevos vendedores en la plataforma</p>
                            </div>
                        </header>

                        <div className="glass-panel rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>
                            
                            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                                <UserPlus className="w-6 h-6 mr-3 text-purple-400" />
                                Crear Nuevo Vendedor
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Nombre de Usuario</label>
                                    <input 
                                        type="text" 
                                        value={nuevoUsername} 
                                        onChange={(e) => setNuevoUsername(e.target.value)} 
                                        required 
                                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white placeholder-slate-500" 
                                        placeholder="Ej. juan_vendedor"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Contraseña</label>
                                    <input 
                                        type="password" 
                                        value={nuevaClave} 
                                        onChange={(e) => setNuevaClave(e.target.value)} 
                                        required 
                                        className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white placeholder-slate-500" 
                                        placeholder="••••••••"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2 font-mono">Rol Asignado</label>
                                    <input 
                                        type="text" 
                                        value="Vendedor (Default)" 
                                        disabled 
                                        className="w-full px-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-slate-500 font-medium cursor-not-allowed" 
                                    />
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={creating}
                                    className="w-full mt-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white py-3.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-purple-500/20 flex items-center justify-center"
                                >
                                    {creating ? (
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : 'Registrar Vendedor'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
