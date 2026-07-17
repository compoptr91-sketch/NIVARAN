import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../APIs/auth.api';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  department?: string | null;
  verified: boolean;
  uploadLimit: number;
  searchLimit: number;
  uploadsUsed: number;
  searchesUsed: number;
}

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string, loginType?: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<any>;
  verifyOtp: (email: string, otp: string, purpose: 'signup' | 'reset') => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchMe = async () => {
    try {
      const res = await authApi.getMe();
      if (res.status === 'success' && res.data?.user) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email: string, password: string, loginType?: string) => {
    const res = await authApi.login(email, password, loginType);
    if (res.status === 'success' && res.data?.user) {
      setUser(res.data.user);
    } else {
      throw new Error(res.message || 'Login failed');
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    return await authApi.signup(name, email, password);
  };

  const verifyOtp = async (email: string, otp: string, purpose: 'signup' | 'reset') => {
    const res = await authApi.verifyOtp(email, otp, purpose);
    if (res.status === 'success') {
      if (purpose === 'signup') {
        await fetchMe();
      }
    } else {
      throw new Error(res.message || 'OTP verification failed');
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authApi.logout();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, verifyOtp, logout, fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
};
