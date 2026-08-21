import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types/index.ts';
import { authApi } from '../services/api.ts';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string; monthlyBudget?: number; currency?: string; seedSampleData?: boolean }) => Promise<void>;
  demoLogin: () => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User> & { password?: string }) => Promise<void>;
  formatCurrency: (amount: number) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('smart_expense_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('smart_expense_token');
      if (storedToken) {
        try {
          const profile = await authApi.getProfile();
          setUser(profile);
          setToken(storedToken);
        } catch (error) {
          console.error('Session expired or invalid token:', error);
          localStorage.removeItem('smart_expense_token');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('smart_expense_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    monthlyBudget?: number;
    currency?: string;
    seedSampleData?: boolean;
  }) => {
    setIsLoading(true);
    try {
      const res = await authApi.register(data);
      localStorage.setItem('smart_expense_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async () => {
    setIsLoading(true);
    try {
      const res = await authApi.demoLogin();
      localStorage.setItem('smart_expense_token', res.token);
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('smart_expense_token');
    setToken(null);
    setUser(null);
  };

  const updateUser = async (data: Partial<User> & { password?: string }) => {
    const res = await authApi.updateProfile(data);
    setUser(res.user);
  };

  // Indian Rupee currency formatter (₹)
  const formatCurrency = (amount: number): string => {
    const symbol = user?.currency || '₹';
    const num = Math.abs(amount || 0);
    const formatted = num.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    });
    return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        register,
        demoLogin,
        logout,
        updateUser,
        formatCurrency,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
