"use client";

export default function KardexTable({ kardex }) {
    return (
        <div className="glass-panel rounded-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-700/50 bg-navy-800/30">
                <h3 className="text-lg font-semibold text-white">Kardex (Últimos Movimientos)</h3>
            </div>
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-400 bg-slate-900/80 uppercase border-b border-slate-700/50">
                        <tr>
                            <th className="px-5 py-4 font-medium">Fecha</th>
                            <th className="px-5 py-4 font-medium">Producto</th>
                            <th className="px-5 py-4 font-medium">Tipo</th>
                            <th className="px-5 py-4 font-medium text-right">Cant.</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                        {kardex.length === 0 ? (
                            <tr><td colSpan="4" className="px-5 py-8 text-center text-slate-500">No hay movimientos registrados</td></tr>
                        ) : (
                            kardex.map((k, i) => (
                                <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-5 py-3 whitespace-nowrap text-slate-400">
                                        {new Date(k.fecha_movimiento).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-3 font-medium text-slate-200">{k.producto_nombre}</td>
                                    <td className="px-5 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                            k.tipo_movimiento === 'ingreso' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                                        }`}>
                                            {k.tipo_movimiento.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-right font-mono">
                                        {k.tipo_movimiento === 'ingreso' ? '+' : '-'}{k.cantidad}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
