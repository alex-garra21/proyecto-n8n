"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Load user from localStorage on mount
        const role = localStorage.getItem('user_role');
        const username = localStorage.getItem('username');

        if (role && username && role !== 'undefined' && username !== 'undefined') {
            setUser({ role, username });
        } else {
            setUser(null);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        if (!loading) {
            // Protect routes
            if (!user && pathname.startsWith('/dashboard')) {
                router.push('/login');
            } else if (user && pathname === '/login') {
                router.push('/dashboard');
            } else if (user && pathname === '/') {
                router.push('/dashboard');
            } else if (!user && pathname === '/') {
                router.push('/login');
            }
        }
    }, [user, loading, pathname, router]);

    const login = (userData) => {
        const usernameVal = userData?.username || userData?.user?.username;
        const roleVal = userData?.role || userData?.user?.role || userData?.rol;

        if (usernameVal && roleVal && usernameVal !== 'undefined' && roleVal !== 'undefined') {
            localStorage.setItem('user_role', roleVal);
            localStorage.setItem('username', usernameVal);
            setUser({ role: roleVal, username: usernameVal });
        } else {
            localStorage.removeItem('user_role');
            localStorage.removeItem('username');
            setUser(null);
        }
        router.push('/dashboard');
    };

    const logout = () => {
        localStorage.removeItem('user_role');
        localStorage.removeItem('username');
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
