import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'student' | 'landlord' | 'admin';
  phoneVerified?: boolean;
  emailVerified?: boolean;
  createdAt?: string;
}

interface AuthCtx {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; msg: string }>;
  adminLogin: (email: string, password: string) => Promise<{ ok: boolean; msg: string }>;
  signup: (data: any) => Promise<{ ok: boolean; msg: string }>;
  logout: () => void;
  pendingUserId: string | null;
  setPendingUserId: (id: string | null) => void;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('rm_token');
    const userData = localStorage.getItem('rm_user');
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch {
        localStorage.removeItem('rm_token');
        localStorage.removeItem('rm_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const data = await api.login({ email, password });
      setUser(data);
      localStorage.setItem('rm_token', data.token);
      localStorage.setItem('rm_user', JSON.stringify(data));
      return { ok: true, msg: 'Login successful!' };
    } catch (error: any) {
      console.error('Login error:', error);
      // Check for admin block message
      if (error.message?.includes('admin portal') || error.message?.includes('Access denied')) {
        return { ok: false, msg: 'Admins must use the admin portal to log in.' };
      }
      return { ok: false, msg: error.message || 'Login failed' };
    }
  }, []);

  const adminLogin = useCallback(async (email: string, password: string) => {
    try {
      const data = await api.adminLogin({ email, password });
      setUser(data);
      localStorage.setItem('rm_token', data.token);
      localStorage.setItem('rm_user', JSON.stringify(data));
      return { ok: true, msg: 'Admin login successful!' };
    } catch (error: any) {
      console.error('Admin login error:', error);
      return { ok: false, msg: error.message || 'Admin login failed' };
    }
  }, []);

  const signup = useCallback(async (data: any) => {
    try {
      const result = await api.signup(data);
      return { ok: true, msg: result.message || 'Account created!' };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { ok: false, msg: error.message || 'Signup failed' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('rm_token');
    localStorage.removeItem('rm_user');
  }, []);

  return (
    <Ctx.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        adminLogin,
        signup,
        logout,
        pendingUserId,
        setPendingUserId,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(Ctx);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};