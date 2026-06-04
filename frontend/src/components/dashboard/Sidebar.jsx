"use client";

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { LogOut, LayoutDashboard, Package, Users, FileText } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    console.log("Datos del usuario en el Sidebar:", user);

    if (!user) {
        return (
            <aside className="w-64 bg-navy-800 border-r border-slate-700/50 flex flex-col transition-all duration-300 relative z-20 shadow-2xl">
                <div className="h-16 flex items-center px-6 border-b border-slate-700/50">
                    <h1 className="text-2xl font-bold text-white tracking-tight">
                        Inv<span className="text-transparent bg-clip-text bg-gradient-to-r from-technical-accent to-purple-500">System</span>
                    </h1>
                </div>
                <div className="flex-1 flex items-center justify-center p-6 text-slate-400">
                    Cargando panel...
                </div>
            </aside>
        );
    }

    const resolvedUsername = user?.username || user?.user?.username || 'Usuario';
    const resolvedRole = user?.role || user?.rol || user?.user?.role || 'Personal';
    const initial = resolvedUsername.charAt(0).toUpperCase();

    const isAdmin = resolvedRole.toLowerCase() === 'admin' || 
                    resolvedRole.toLowerCase() === 'administrador';

    return (
        <aside className="w-64 bg-navy-800 border-r border-slate-700/50 flex flex-col transition-all duration-300 relative z-20 shadow-2xl">
            <div className="h-16 flex items-center px-6 border-b border-slate-700/50">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                    Inv<span className="text-transparent bg-clip-text bg-gradient-to-r from-technical-accent to-purple-500">System</span>
                </h1>
            </div>
            
            <div className="flex-1 overflow-y-auto py-6">
                <nav className="space-y-2 px-3">
                    <Link href="/dashboard" className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${pathname === '/dashboard' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800'}`}>
                        <LayoutDashboard className={`mr-3 flex-shrink-0 h-5 w-5 ${pathname === '/dashboard' ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                        Dashboard
                    </Link>

                    {isAdmin && (
                        <>
                            <Link href="/dashboard/productos" className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${pathname === '/dashboard/productos' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800'}`}>
                                <Package className={`mr-3 flex-shrink-0 h-5 w-5 ${pathname === '/dashboard/productos' ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                                Gestión de Productos
                            </Link>
                            <Link href="/dashboard/usuarios" className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${pathname === '/dashboard/usuarios' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800'}`}>
                                <Users className={`mr-3 flex-shrink-0 h-5 w-5 ${pathname === '/dashboard/usuarios' ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                                Gestión de Usuarios
                            </Link>
                            <Link href="/dashboard/reportes" className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${pathname === '/dashboard/reportes' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-slate-800'}`}>
                                <FileText className={`mr-3 flex-shrink-0 h-5 w-5 ${pathname === '/dashboard/reportes' ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}  />
                                Reporte Diario
                            </Link>
                        </>
                    )}
                </nav>
            </div>
            
            <div className="border-t border-slate-700/50 p-4 bg-navy-900/50">
                <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-technical-accent to-purple-500 flex items-center justify-center text-white font-bold mr-3">
                        <span>{initial}</span>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white">{resolvedUsername}</p>
                        <p className="text-xs font-medium text-technical-accent uppercase tracking-wider">{resolvedRole}</p>
                    </div>
                    <button onClick={logout} className="ml-auto p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all" title="Cerrar sesión">
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </aside>
    );
}
