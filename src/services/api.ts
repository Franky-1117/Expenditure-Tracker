import axios from 'axios';
import {
  User,
  Transaction,
  Budget,
  FinancialGoal,
  CategoryItem,
  DashboardSummary,
  MonthlyTrendData,
  CategoryBreakdown,
  SpendingInsight,
} from '../types/index.ts';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token if available in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smart_expense_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept 401 unauthorized to clear invalid tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid, but let the context handle redirect
      if (localStorage.getItem('smart_expense_token')) {
        localStorage.removeItem('smart_expense_token');
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authApi = {
  register: async (data: { name: string; email: string; password: string; monthlyBudget?: number; currency?: string; seedSampleData?: boolean }) => {
    const res = await api.post<{ token: string; user: User; message: string }>('/auth/register', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await api.post<{ token: string; user: User; message: string }>('/auth/login', data);
    return res.data;
  },
  demoLogin: async () => {
    const res = await api.post<{ token: string; user: User; message: string }>('/auth/demo');
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get<User>('/auth/profile');
    return res.data;
  },
  updateProfile: async (data: Partial<User> & { password?: string }) => {
    const res = await api.put<{ message: string; user: User }>('/auth/profile', data);
    return res.data;
  },
};

// Transaction Services
export const transactionApi = {
  getAll: async (params?: {
    search?: string;
    category?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: string;
    limit?: number;
    page?: number;
  }) => {
    const res = await api.get<{ total: number; transactions: Transaction[] }>('/transactions', { params });
    return res.data;
  },
  getById: async (id: string) => {
    const res = await api.get<Transaction>(`/transactions/${id}`);
    return res.data;
  },
  create: async (data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => {
    const res = await api.post<{ message: string; transaction: Transaction }>('/transactions', data);
    return res.data;
  },
  update: async (id: string, data: Partial<Transaction>) => {
    const res = await api.put<{ message: string; transaction: Transaction }>(`/transactions/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete<{ message: string; id: string }>(`/transactions/${id}`);
    return res.data;
  },
};

// Budget Services
export const budgetApi = {
  getAll: async (params?: { month?: number; year?: number }) => {
    const res = await api.get<{ month: number; year: number; totalSpent: number; budgets: Budget[] }>('/budgets', { params });
    return res.data;
  },
  createOrUpdate: async (data: { category: string; amount: number; month?: number; year?: number }) => {
    const res = await api.post<{ message: string; budget: Budget }>('/budgets', data);
    return res.data;
  },
  update: async (id: string, data: { amount?: number; category?: string }) => {
    const res = await api.put<{ message: string; budget: Budget }>(`/budgets/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete<{ message: string; id: string }>(`/budgets/${id}`);
    return res.data;
  },
};

// Dashboard Services
export const dashboardApi = {
  getSummary: async (params?: { month?: number; year?: number }) => {
    const res = await api.get<DashboardSummary & { alerts: any[]; recentTransactions: Transaction[] }>('/dashboard/summary', { params });
    return res.data;
  },
  getMonthlyTrends: async () => {
    const res = await api.get<MonthlyTrendData[]>('/dashboard/monthly');
    return res.data;
  },
  getCategories: async (params?: { month?: number; year?: number }) => {
    const res = await api.get<{ totalExpense: number; month: number; year: number; categories: CategoryBreakdown[] }>('/dashboard/categories', { params });
    return res.data;
  },
  getInsights: async () => {
    const res = await api.get<SpendingInsight[]>('/dashboard/insights');
    return res.data;
  },
};

// Goals Services
export const goalApi = {
  getAll: async () => {
    const res = await api.get<FinancialGoal[]>('/goals');
    return res.data;
  },
  create: async (data: Omit<FinancialGoal, 'id' | 'userId' | 'createdAt'>) => {
    const res = await api.post<{ message: string; goal: FinancialGoal }>('/goals', data);
    return res.data;
  },
  update: async (id: string, data: Partial<FinancialGoal>) => {
    const res = await api.put<{ message: string; goal: FinancialGoal }>(`/goals/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await api.delete<{ message: string; id: string }>(`/goals/${id}`);
    return res.data;
  },
};

// Categories Services
export const categoryApi = {
  getAll: async () => {
    const res = await api.get<CategoryItem[]>('/categories');
    return res.data;
  },
  create: async (data: { name: string; type: 'income' | 'expense'; color?: string; icon?: string }) => {
    const res = await api.post<{ message: string; category: CategoryItem }>('/categories', data);
    return res.data;
  },
};

export default api;
