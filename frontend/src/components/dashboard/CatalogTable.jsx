"use client";

import { useAuth } from '@/context/AuthContext';
import { Edit2, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { editarProductoAction, eliminarProductoAction } from '@/app/dashboard/actions';

export default function CatalogTable({ productos, reloadData }) {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin' || user?.role === 'administrador';

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: '¿Está seguro?',
            text: "No podrá revertir esta acción",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48', // rose-600
            cancelButtonColor: '#334155', // slate-700
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                const res = await eliminarProductoAction(id, user.username);

                if (res && (res.success || res.success === 'true')) {
                    Swal.fire({
                        title: 'Eliminado',
                        text: res.message || 'El producto ha sido eliminado.',
                        icon: 'success',
                        background: '#1e293b',
                        color: '#fff'
                    });
                    reloadData();
                } else {
                    throw new Error(res.message || "Error al eliminar");
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    title: 'Error',
                    text: error.message || 'No se pudo eliminar el producto.',
                    icon: 'error',
                    background: '#1e293b',
                    color: '#fff'
                });
            }
        }
    };

    const handleEdit = async (producto) => {
        const { value: formValues } = await Swal.fire({
            title: 'Editar Producto',
            html: `
                <div class="flex flex-col gap-3 text-left">
                    <label class="text-sm text-slate-300">Nombre</label>
                    <input id="swal-input-nombre" class="swal2-input !mt-0 !w-full" value="${producto.nombre}">
                    <label class="text-sm text-slate-300">Categoría</label>
                    <input id="swal-input-categoria" class="swal2-input !mt-0 !w-full" value="${producto.categoria}">
                    <label class="text-sm text-slate-300">Precio (Q.)</label>
                    <input id="swal-input-precio" type="number" step="0.01" class="swal2-input !mt-0 !w-full" value="${producto.precio}">
                    <label class="text-sm text-slate-300">Stock Mínimo</label>
                    <input id="swal-input-minimo" type="number" class="swal2-input !mt-0 !w-full" value="${producto.stock_minimo}">
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Guardar Cambios',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#0ea5e9',
            cancelButtonColor: '#334155',
            background: '#1e293b',
            color: '#fff',
            preConfirm: () => {
                return {
                    nombre: document.getElementById('swal-input-nombre').value,
                    categoria: document.getElementById('swal-input-categoria').value,
                    precio: document.getElementById('swal-input-precio').value,
                    stock_minimo: document.getElementById('swal-input-minimo').value
                };
            }
        });

        if (formValues) {
            try {
                const res = await editarProductoAction(producto.id, formValues, user.username);

                if (res && (res.success || res.success === 'true')) {
                    Swal.fire({
                        title: 'Actualizado',
                        text: res.message || 'El producto se actualizó correctamente.',
                        icon: 'success',
                        background: '#1e293b',
                        color: '#fff'
                    });
                    reloadData();
                } else {
                    throw new Error(res.message || "Error al actualizar");
                }
            } catch (error) {
                console.error(error);
                Swal.fire({
                    title: 'Error',
                    text: error.message || 'No se pudo actualizar el producto.',
                    icon: 'error',
                    background: '#1e293b',
                    color: '#fff'
                });
            }
        }
    };

    return (
        <div className="glass-panel rounded-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-700/50 bg-navy-800/30 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Catálogo de Productos</h3>
            </div>
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-400 bg-slate-900/80 uppercase border-b border-slate-700/50">
                        <tr>
                            <th className="px-5 py-4 font-medium">ID</th>
                            <th className="px-5 py-4 font-medium">Producto</th>
                            <th className="px-5 py-4 font-medium">Stock</th>
                            <th className="px-5 py-4 font-medium">Precio</th>
                            {isAdmin && <th className="px-5 py-4 font-medium text-center">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                        {productos.length === 0 ? (
                            <tr><td colSpan={isAdmin ? 5 : 4} className="px-5 py-8 text-center text-slate-500">No hay productos en el catálogo</td></tr>
                        ) : (
                            productos.map((prod, index) => (
                                <tr key={prod.id || index} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-5 py-3 font-mono text-xs">{prod.id}</td>
                                    <td className="px-5 py-3">
                                        <p className="font-medium text-slate-200">{prod.nombre}</p>
                                        <p className="text-xs text-slate-500">{prod.categoria || 'Electrónica'}</p>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                            parseInt(prod.stock || 0) <= parseInt(prod.stock_minimo || 5) ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                                        }`}>
                                            {prod.stock || 0} / {prod.stock_minimo || 5} min
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">Q. {parseFloat(prod.precio || 0).toFixed(2)}</td>
                                    {isAdmin && (
                                        <td className="px-5 py-3 text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button onClick={() => handleEdit(prod)} className="p-1.5 text-slate-400 hover:text-technical-accent hover:bg-technical-accent/10 rounded transition-colors" title="Editar">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(prod.id)} className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded transition-colors" title="Eliminar">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
