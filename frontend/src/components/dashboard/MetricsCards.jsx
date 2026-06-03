"use client";

import { useAuth } from '@/context/AuthContext';
import { Package, DollarSign } from 'lucide-react';

export default function MetricsCards({ totalItems, totalValue }) {
    const { user } = useAuth();

    if (!user || (user.role !== 'administrador' && user.role !== 'admin')) {
        return null; // admin-only
    }

    const formattedValue = new Intl.NumberFormat('es-GT', { 
        style: 'currency', 
        currency: 'GTQ' 
    }).format(totalValue || 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute right-[-10%] top-[-20%] w-32 h-32 bg-technical-accent/20 rounded-full blur-2xl group-hover:bg-technical-accent/30 transition-all duration-500"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-sm font-medium text-slate-400 mb-1">Total de Artículos</p>
                        <h3 className="text-4xl font-bold text-white tracking-tight">{totalItems || 0}</h3>
                    </div>
                    <div className="p-3 bg-technical-accent/10 rounded-xl text-technical-accent">
                        <Package className="w-6 h-6" />
                    </div>
                </div>
            </div>
            <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute right-[-10%] top-[-20%] w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl group-hover:bg-emerald-500/30 transition-all duration-500"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-sm font-medium text-slate-400 mb-1">Valor Total</p>
                        <h3 className="text-4xl font-bold text-white tracking-tight">{formattedValue}</h3>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                        <DollarSign className="w-6 h-6" />
                    </div>
                </div>
            </div>
        </div>
    );
}
