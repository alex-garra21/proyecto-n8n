import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Swal from 'sweetalert2';
import { N8N_ENDPOINTS } from '@/config/endpoints';
import { dispararReporteCorreoManual, dispararReporteTelegramManual } from '@/app/dashboard/actions';

export const exportarCSV = (productos) => {
    try {
        if (!productos || productos.length === 0) {
            Swal.fire('Error', 'No hay datos para exportar', 'error');
            return;
        }

        const headers = ['ID', 'Producto', 'Categoria', 'Precio', 'Stock', 'Minimo'];
        const rows = productos.map(p => [p.id, p.nombre, p.categoria, p.precio, p.stock_actual, p.stock_minimo]);
        
        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");
            
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `inventario_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        Swal.fire({
            title: 'Exportación Exitosa',
            text: 'El archivo CSV se ha descargado correctamente.',
            icon: 'success',
            toast: true,
            position: 'bottom-end',
            showConfirmButton: false,
            timer: 3000
        });
    } catch (error) {
        console.error("Error al exportar CSV:", error);
        Swal.fire('Error', 'Hubo un problema al generar el CSV', 'error');
    }
};

export const exportarPDF = (productos) => {
    try {
        if (!productos || productos.length === 0) {
            Swal.fire('Error', 'No hay datos para exportar', 'error');
            return;
        }

        const doc = new jsPDF();
        
        // Título
        doc.setFontSize(18);
        doc.setTextColor(15, 23, 42); // navy-900
        doc.text('Reporte de Inventario', 14, 22);
        
        // Subtítulo con fecha
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generado el: ${new Date().toLocaleString()}`, 14, 30);
        
        // Tabla
        doc.autoTable({
            startY: 40,
            head: [['ID', 'Producto', 'Categoría', 'Precio (Q.)', 'Stock', 'Min.']],
            body: productos.map(p => [
                p.id, 
                p.nombre, 
                p.categoria, 
                p.precio, 
                p.stock_actual, 
                p.stock_minimo
            ]),
            theme: 'grid',
            headStyles: { fillColor: [14, 165, 233] }, // technical-accent
            alternateRowStyles: { fillColor: [241, 245, 249] }
        });
        
        doc.save(`reporte_inventario_${new Date().toISOString().split('T')[0]}.pdf`);
        
        Swal.fire({
            title: 'Exportación Exitosa',
            text: 'El reporte PDF se ha generado correctamente.',
            icon: 'success',
            toast: true,
            position: 'bottom-end',
            showConfirmButton: false,
            timer: 3000
        });
    } catch (error) {
        console.error("Error al exportar PDF:", error);
        Swal.fire('Error', 'Hubo un problema al generar el PDF', 'error');
    }
};

export const enviarReporteCorreo = async () => {
    const result = await Swal.fire({
        title: 'Enviar Reporte',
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
        confirmButtonColor: '#0ea5e9',
        cancelButtonColor: '#334155',
        background: '#1e293b',
        color: '#fff'
    });

    if (result.isConfirmed) {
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

        try {
            const res = await dispararReporteCorreoManual();

            if (res && res.success) {
                Swal.fire({
                    title: '¡Enviado!',
                    text: res.message || 'El reporte ha sido enviado exitosamente al correo del Administrador.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff',
                    confirmButtonColor: '#0ea5e9'
                });
            } else {
                throw new Error(res?.message || 'Error en la respuesta del servidor');
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                title: 'Error',
                text: error.message || 'No se pudo enviar el reporte. Verifique la conexión con el servidor.',
                icon: 'error',
                background: '#1e293b',
                color: '#fff',
                confirmButtonColor: '#0ea5e9'
            });
        }
    }
};

export const enviarReporteTelegram = async () => {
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

        try {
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
        }
    }
};
