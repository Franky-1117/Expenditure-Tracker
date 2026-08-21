import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  WalletCards,
  PiggyBank,
  CalendarDays,
  Flame,
  Plus,
  ArrowRight,
  RefreshCw,
  ShoppingBag,
  Car,
  Utensils,
  Home,
  Zap,
  Film,
  HeartPulse,
  CreditCard,
  HelpCircle,
  Briefcase,
  Laptop,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { dashboardApi, transactionApi } from '../services/api.ts';
import { DashboardSummary, MonthlyTrendData, CategoryBreakdown, SpendingInsight, Transaction } from '../types/index.ts';
import { StatCard } from '../components/dashboard/StatCard.tsx';
import { BudgetAlerts } from '../components/dashboard/BudgetAlerts.tsx';
import { MonthlyComparisonChart, CategoryPieChart } from '../components/dashboard/ExpenseCharts.tsx';
import { formatDate } from '../utils/helpers.ts';

interface DashboardPageProps {
  selectedMonth: number;
  selectedYear: number;
  onNavigateToTab: (tab: string) => void;
  onOpenAddModal: (defaultType?: 'income' | 'expense') => void;
  onEditTransaction?: (tx: Transaction) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  selectedMonth,
  selectedYear,
  onNavigateToTab,
  onOpenAddModal,
  onEditTransaction,
}) => {
  const { formatCurrency, user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrendData[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [insights, setInsights] = useState<SpendingInsight[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [sumRes, trendsRes, catRes, insRes] = await Promise.all([
        dashboardApi.getSummary({ month: selectedMonth, year: selectedYear }),
        dashboardApi.getMonthlyTrends(),
        dashboardApi.getCategories({ month: selectedMonth, year: selectedYear }),
        dashboardApi.getInsights(),
      ]);

      setSummary(sumRes);
      setAlerts(sumRes.alerts || []);
      setRecentTransactions(sumRes.recentTransactions || []);
      setMonthlyTrends(trendsRes);
      setCategories(catRes.categories || []);
      setInsights(insRes);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]);

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('food') || cat.includes('dining')) return Utensils;
    if (cat.includes('transport') || cat.includes('car')) return Car;
    if (cat.includes('rent') || cat.includes('house')) return Home;
    if (cat.includes('shop')) return ShoppingBag;
    if (cat.includes('bill') || cat.includes('util')) return Zap;
    if (cat.includes('entertain') || cat.includes('movie')) return Film;
    if (cat.includes('health') || cat.includes('med')) return HeartPulse;
    if (cat.includes('subscript')) return CreditCard;
    if (cat.includes('salary')) return Briefcase;
    if (cat.includes('freelance')) return Laptop;
    if (cat.includes('invest')) return TrendingUp;
    return HelpCircle;
  };

  const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  if (isLoading && !summary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading your financial dashboard...</p>
      </div>
    );
  }

  const balance = summary ? summary.totalBalance : 0;
  const income = summary ? summary.totalIncome : 0;
  const expenses = summary ? summary.totalExpenses : 0;
  const monthlyBudget = summary ? summary.monthlyBudget : 0;
  const remaining = summary ? summary.remainingBudget : 0;
  const usagePct = summary ? summary.budgetUsagePercentage : 0;
  const avgDaily = summary ? summary.avgDailySpend : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Greeting & Quick Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#4A4E31] text-white p-6 rounded-3xl border border-[#3E4229] shadow-sm">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#DDE5B6]">
            {monthNames[selectedMonth]} {selectedYear} Overview
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-0.5 text-white">
            Smart Financial Dashboard
          </h2>
          <p className="text-xs text-[#E9EDC9] mt-1 max-w-lg leading-relaxed">
            Track daily cashflow, monitor real-time category budget thresholds, and build healthy savings habits.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => onOpenAddModal('expense')}
            className="bg-[#8B4513] hover:bg-[#743A10] text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
          <button
            onClick={() => onOpenAddModal('income')}
            className="bg-[#DDE5B6] hover:bg-[#CCD5AE] text-[#4A4E31] font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Income</span>
          </button>
        </div>
      </div>

      {/* Primary Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Total Balance */}
        <StatCard
          title="Total Balance"
          amount={formatCurrency(balance)}
          icon={Wallet}
          variant={balance >= 0 ? 'emerald' : 'rose'}
          subtitle={balance >= 0 ? 'Net positive cash flow' : 'Expenses exceed income'}
        />

        {/* Total Income */}
        <StatCard
          title="Total Income"
          amount={formatCurrency(income)}
          icon={ArrowDownLeft}
          variant="emerald"
          subtitle={`${summary?.transactionCount || 0} transactions this month`}
        />

        {/* Total Expenses */}
        <StatCard
          title="Total Expenses"
          amount={formatCurrency(expenses)}
          icon={ArrowUpRight}
          variant="rose"
          subtitle={`Avg ${formatCurrency(avgDaily)}/day`}
        />

        {/* Monthly Budget */}
        <StatCard
          title="Monthly Budget"
          amount={formatCurrency(monthlyBudget)}
          icon={WalletCards}
          variant="indigo"
          progress={{
            value: usagePct,
            label: `${usagePct}% spent`,
          }}
        />

        {/* Remaining Budget */}
        <StatCard
          title="Remaining Budget"
          amount={formatCurrency(remaining)}
          icon={PiggyBank}
          variant={remaining > 0 ? 'amber' : 'rose'}
          subtitle={remaining > 0 ? 'Safe remaining allowance' : 'Budget limit reached!'}
        />
      </div>

      {/* Budget Alerts Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#4A4E31]">
            Real-time Budget Status &amp; Alerts
          </h3>
          <button
            onClick={() => onNavigateToTab('budget')}
            className="text-xs font-bold text-[#6B705C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Budget Settings <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <BudgetAlerts alerts={alerts} onNavigateToBudgets={() => onNavigateToTab('budget')} />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MonthlyComparisonChart data={monthlyTrends} />
        </div>
        <div className="lg:col-span-1">
          <CategoryPieChart categories={categories} totalExpense={expenses} />
        </div>
      </div>

      {/* Smart Insights & Largest Expense Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Smart Spending Insights */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#E5E2D9] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#4A4E31]">Smart Spending Insights</h3>
              <p className="text-xs text-[#7F7C73]">Automated financial intelligence &amp; patterns</p>
            </div>
            <span className="p-2 rounded-xl bg-[#DDE5B6] text-[#4A4E31]">
              <TrendingUp className="w-5 h-5" />
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="p-4 rounded-2xl bg-[#FBFBFA] border border-[#E5E2D9]"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-bold text-xs text-[#4A4E31]">{ins.title}</h4>
                  {ins.metric && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DDE5B6] text-[#4A4E31]">
                      {ins.metric}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#7F7C73] leading-relaxed mt-1">{ins.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Largest Expense Highlight Card */}
        <div className="lg:col-span-1 bg-[#F2F0E9] text-[#2D2D2D] rounded-3xl p-6 border border-[#E5E2D9] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-[#8B4513] uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#8B4513]" /> Largest Single Expense
              </span>
              <span className="text-xs text-[#7F7C73] font-medium">{monthNames[selectedMonth]}</span>
            </div>

            {summary?.largestExpense ? (
              <div className="mt-2">
                <h4 className="text-2xl font-bold text-[#8B4513]">
                  {formatCurrency(summary.largestExpense.amount)}
                </h4>
                <p className="font-bold text-sm text-[#2D2D2D] mt-1">
                  {summary.largestExpense.description}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-white text-[#4A4E31] border border-[#E5E2D9]">
                    {summary.largestExpense.category}
                  </span>
                  <span className="text-xs text-[#7F7C73] flex items-center gap-1">
                    <CalendarDays className="w-3 h-3 text-[#6B705C]" />
                    {formatDate(summary.largestExpense.date)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-[#7F7C73] text-xs">
                No major expenses logged for this month yet.
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-[#E5E2D9] flex items-center justify-between text-xs text-[#7F7C73]">
            <span>Avg Daily Spend:</span>
            <strong className="text-[#2D2D2D] text-sm font-bold">{formatCurrency(avgDaily)}/day</strong>
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-white rounded-3xl p-6 border border-[#E5E2D9] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-[#4A4E31]">Recent Transactions</h3>
            <p className="text-xs text-[#7F7C73]">Latest income and expense entries</p>
          </div>
          <button
            onClick={() => onNavigateToTab('transactions')}
            className="text-xs font-bold text-[#6B705C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All ({summary?.transactionCount || 0}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm font-semibold text-[#7F7C73]">No transactions recorded yet.</p>
            <p className="text-xs text-[#7F7C73] mt-1">Add your first income or expense to get started.</p>
            <button
              onClick={() => onOpenAddModal('expense')}
              className="mt-3 px-4 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Record Transaction
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2D9] text-[#7F7C73] font-semibold">
                  <th className="pb-3 pl-1">Date</th>
                  <th className="pb-3">Description</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3 text-right pr-2">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D9]/70">
                {recentTransactions.map((tx) => {
                  const Icon = getCategoryIcon(tx.category);
                  const isIncome = tx.type === 'income';

                  return (
                    <tr
                      key={tx.id}
                      onClick={() => onEditTransaction && onEditTransaction(tx)}
                      className="hover:bg-[#FBFBFA] transition-colors group cursor-pointer"
                    >
                      <td className="py-3 pl-1 text-[#7F7C73] whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 font-semibold text-[#2D2D2D]">
                        <div className="flex items-center gap-2">
                          <div
                            className={`p-1.5 rounded-lg shrink-0 ${
                              isIncome
                                ? 'bg-[#DDE5B6] text-[#4A4E31]'
                                : 'bg-[#FAEDCD] text-[#8B4513]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className="truncate max-w-[200px] sm:max-w-xs">{tx.description}</span>
                          {tx.isRecurring && (
                            <span className="text-[10px] bg-[#F2F0E9] text-[#7F7C73] px-1.5 py-0.5 rounded">
                              Recurring
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-[#4A4E31]">
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F2F0E9] text-[11px] font-medium border border-[#E5E2D9]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 text-[#7F7C73]">
                        {tx.paymentMethod || 'UPI'}
                      </td>
                      <td
                        className={`py-3 text-right pr-2 font-bold whitespace-nowrap ${
                          isIncome ? 'text-[#4A4E31]' : 'text-[#8B4513]'
                        }`}
                      >
                        {isIncome ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
