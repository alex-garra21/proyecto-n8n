import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Swal from 'sweetalert2';
import { N8N_ENDPOINTS } from '@/config/endpoints';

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
    const { value: email } = await Swal.fire({
        title: 'Enviar Reporte',
        input: 'email',
        inputLabel: 'Dirección de correo electrónico',
        inputPlaceholder: 'ejemplo@correo.com',
        showCancelButton: true,
        confirmButtonText: 'Enviar',
        cancelButtonText: 'Cancelar'
    });

    if (email) {
        Swal.fire({
            title: 'Enviando...',
            text: 'Por favor espere mientras se envía el reporte',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const response = await fetch(N8N_ENDPOINTS.dashboard, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accion: 'enviar_reporte',
                    email: email,
                    usuario: localStorage.getItem('username')
                })
            });

            if (response.ok) {
                Swal.fire('¡Enviado!', 'El reporte ha sido enviado exitosamente al correo proporcionado.', 'success');
            } else {
                throw new Error('Error en la respuesta del servidor');
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire('Error', 'No se pudo enviar el reporte. Verifique la conexión con el servidor.', 'error');
        }
    }
};
