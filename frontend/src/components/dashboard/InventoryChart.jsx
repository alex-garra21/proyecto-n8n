"use client";

import { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { TrendingDown } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function InventoryChart({ productos }) {
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: []
    });

    useEffect(() => {
        if (!productos || productos.length === 0) return;

        // Filtrar productos críticos
        const dataCritical = productos
            .filter(p => {
                const stockVal = p.stock !== undefined ? parseInt(p.stock) : parseInt(p.stock_actual || 0);
                const minVal = p.stock_minimo !== undefined ? parseInt(p.stock_minimo) : 5;
                return stockVal <= minVal;
            })
            .sort((a, b) => {
                const stockA = a.stock !== undefined ? parseInt(a.stock) : parseInt(a.stock_actual || 0);
                const stockB = b.stock !== undefined ? parseInt(b.stock) : parseInt(b.stock_actual || 0);
                return stockA - stockB;
            })
            .slice(0, 5);

        if (dataCritical.length === 0) {
            setChartData({ labels: [], datasets: [] });
            return;
        }

        setChartData({
            labels: dataCritical.map(p => p.nombre.substring(0, 15) + (p.nombre.length > 15 ? '...' : '')),
            datasets: [
                {
                    label: 'Stock Actual',
                    data: dataCritical.map(p => p.stock !== undefined ? parseInt(p.stock) : parseInt(p.stock_actual || 0)),
                    backgroundColor: 'rgba(244, 63, 94, 0.8)', // rose-500
                    borderColor: 'rgba(244, 63, 94, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                },
                {
                    label: 'Stock Mínimo',
                    data: dataCritical.map(p => p.stock_minimo !== undefined ? parseInt(p.stock_minimo) : 5),
                    backgroundColor: 'rgba(51, 65, 85, 0.8)', // slate-700
                    borderColor: 'rgba(51, 65, 85, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                }
            ]
        });
    }, [productos]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: { color: '#94a3b8' } // slate-400
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)', // navy-900
                titleColor: '#fff',
                bodyColor: '#cbd5e1', // slate-300
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 10
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: '#64748b' } // slate-500
            },
            x: {
                grid: { display: false },
                ticks: { color: '#64748b' }
            }
        }
    };

    return (
        <div className="glass-panel rounded-2xl p-6 lg:col-span-2 flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <TrendingDown className="w-5 h-5 mr-2 text-rose-400" />
                Top Productos Críticos
            </h3>
            <div className="flex-1 relative w-full h-64">
                {chartData.labels.length > 0 ? (
                    <Bar options={options} data={chartData} />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
                        No hay productos críticos o datos suficientes
                    </div>
                )}
            </div>
        </div>
    );
}
