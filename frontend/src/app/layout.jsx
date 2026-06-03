import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Sistema de Inventario - Next.js',
  description: 'Sistema de Gestión Escolar / Inventario Relacional Local',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="antialiased h-screen overflow-hidden" suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
