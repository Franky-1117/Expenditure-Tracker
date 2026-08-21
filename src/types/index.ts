export type TransactionType = 'income' | 'expense';
export type PaymentMethod = 'UPI' | 'Card' | 'Cash' | 'Net Banking' | 'Other' | string;

export interface User {
  id: string;
  name: string;
  email: string;
  monthlyBudget?: number;
  currency?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  paymentMethod?: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string; // 'Overall' or specific category name
  amount: number;
  month: number; // 1 - 12
  year: number;
  createdAt: string;
  spent?: number;
  remaining?: number;
  percentage?: number;
  status?: 'normal' | 'warning_70' | 'danger_90' | 'exceeded_100';
}

export interface FinancialGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category?: string;
  color?: string;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  isCustom?: boolean;
}

export interface DashboardSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  monthlyBudget: number;
  remainingBudget: number;
  budgetUsagePercentage: number;
  avgDailySpend: number;
  largestExpense: {
    amount: number;
    description: string;
    category: string;
    date: string;
  } | null;
  transactionCount: number;
  month: number;
  year: number;
}

export interface MonthlyTrendData {
  monthName: string;
  month: number;
  year: number;
  income: number;
  expense: number;
  savings: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface SpendingInsight {
  id: string;
  type: 'increase' | 'decrease' | 'saving' | 'alert' | 'tip';
  title: string;
  message: string;
  metric?: string;
}

export interface BudgetAlert {
  category: string;
  budgetAmount: number;
  spentAmount: number;
  percentage: number;
  level: 'warning_70' | 'danger_90' | 'exceeded_100';
  message: string;
}
