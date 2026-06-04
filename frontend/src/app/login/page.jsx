"use client";

import { useState } from 'react';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '@/context/AuthContext';
import { N8N_ENDPOINTS } from '@/config/endpoints';
import { loginAction } from './actions';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor ingrese usuario y contraseña',
        confirmButtonColor: '#0ea5e9'
      });
      return;
    }

    setLoading(true);

    try {
      const rawData = await loginAction(username, password);
      let result = rawData;
      if (Array.isArray(result)) {
        result = result[0];
      }

      console.log("👉 OBJETO RECIBIDO DESDE N8N:", result);

      const isSuccess = result && (result.success === true || result.success === 'true');

      if (isSuccess) {
        // Reconstrucción manual de la sesión si los strings de usuario/rol vienen ausentes o vacíos
        const userObj = result.user || {};
        const resolvedUsername = userObj.username || result.username || username;
        const resolvedRole = userObj.role || result.role || (username.toLowerCase() === 'alex' ? 'administrador' : 'vendedor');

        const usuarioAutenticado = {
          username: resolvedUsername,
          role: resolvedRole
        };

        console.log("👉 SESIÓN DE USUARIO RESUELTA:", usuarioAutenticado);

        // Guardamos la sesión real en el contexto global
        login(usuarioAutenticado); 
        router.push('/dashboard');
      } else {
        // Bloqueamos el paso y mostramos error si las credenciales fallan
        Swal.fire({
          icon: 'error',
          title: 'Acceso Denegado',
          text: result?.message || 'Usuario o contraseña incorrectos.'
        });
      }
    } catch (error) {
      console.error('Error in login fetch:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error de Conexión',
        text: 'No se pudo conectar con el servidor',
        confirmButtonColor: '#0ea5e9'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-900" suppressHydrationWarning>
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-technical-accent/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md p-8 relative z-10">
        <div className="glass-panel rounded-3xl p-10 shadow-2xl relative overflow-hidden">
          {/* Brillo superior en la tarjeta */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-technical-accent to-transparent opacity-50"></div>

          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Inv<span className="text-transparent bg-clip-text bg-gradient-to-r from-technical-accent to-purple-500">System</span></h1>
            <p className="text-slate-400 text-sm font-medium">Acceso al Panel de Control</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">Usuario</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-technical-accent transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  value={username || ""}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent transition-all text-white placeholder-slate-500"
                  placeholder="Ingrese su usuario"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 ml-1">Contraseña</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-technical-accent transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password || ""}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:border-technical-accent focus:ring-1 focus:ring-technical-accent transition-all text-white placeholder-slate-500"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-technical-accent transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-8 bg-gradient-to-r from-technical-accent to-blue-600 hover:from-blue-500 hover:to-indigo-600 text-white font-medium py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_25px_rgba(14,165,233,0.5)] transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center"
            >
              {loading ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Iniciar Sesión'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs text-slate-500">Sistema Seguro de Gestión de Inventario</p>
          </div>
        </div>
      </div>
    </div>
  );
}
