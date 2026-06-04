"use client";

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import { ArrowRightLeft } from 'lucide-react';
import { registrarMovimientoAction } from '@/app/dashboard/actions';

export default function FormsPanel({ productos, reloadData }) {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin' || user?.role === 'administrador';

    // Movimiento State
    const [movProducto, setMovProducto] = useState('');
    const [movTipo, setMovTipo] = useState('');
    const [movCantidad, setMovCantidad] = useState('');

    const handleMovimientoSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await registrarMovimientoAction(movProducto, movCantidad, movTipo, user?.username || 'Juan');

            if (res && (res.success || res.success === 'true')) {
                Swal.fire({
                    title: 'Movimiento Registrado',
                    text: res.message || 'El inventario se ha actualizado.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff'
                });
                setMovProducto(''); setMovTipo(''); setMovCantidad('');
                reloadData();
            } else {
                throw new Error(res.message || "Error en servidor");
            }
        } catch (error) {
            Swal.fire('Error', error.message || 'No se pudo registrar el movimiento', 'error');
        }
    };

    return (
        <div className="space-y-6">
            {/* Control de Movimientos */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-semibold text-white mb-5 flex items-center">
                    <ArrowRightLeft className="w-5 h-5 mr-2 text-technical-accent" />
                    Registrar Movimiento
                </h3>
                <form onSubmit={handleMovimientoSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Producto</label>
                        <select
                            value={movProducto}
                            onChange={(e) => setMovProducto(e.target.value ? parseInt(e.target.value, 10) : '')}
                            required
                            className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white"
                        >
                            <option value="" disabled>Seleccione un producto</option>
                            {productos.map((prod) => (
                                <option key={prod.id} value={prod.id}>{prod.nombre}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de Movimiento</label>
                        <select
                            value={movTipo}
                            onChange={(e) => setMovTipo(e.target.value ? parseInt(e.target.value, 10) : '')}
                            required
                            className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white"
                        >
                            <option value="" disabled>Seleccione el tipo</option>
                            {isAdmin && <option value="0">Ingreso (+)</option>}
                            <option value="1">Devolución (+)</option>
                            <option value="2">Venta (-)</option>
                            <option value="3">Merma (-)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Cantidad</label>
                        <input
                            type="number"
                            value={movCantidad}
                            onChange={(e) => setMovCantidad(e.target.value ? parseInt(e.target.value, 10) : '')}
                            required min="1"
                            className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent text-white"
                            placeholder="Ej. 10"
                        />
                    </div>
                    <button type="submit" className="w-full mt-4 bg-gradient-to-r from-technical-accent to-blue-600 hover:from-blue-500 hover:to-indigo-600 text-white py-3 rounded-xl font-medium transition-all shadow-lg hover:shadow-technical-accent/20">
                        Registrar
                    </button>
                </form>
            </div>
        </div>
    );
}
