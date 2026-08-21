import React, { useState, useEffect } from 'react';
import {
  PieChart as PieIcon,
  Download,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { dashboardApi } from '../services/api.ts';
import { MonthlyTrendData, CategoryBreakdown, DashboardSummary } from '../types/index.ts';
import { MonthlyComparisonChart, CategoryPieChart } from '../components/dashboard/ExpenseCharts.tsx';

interface AnalyticsPageProps {
  selectedMonth: number;
  selectedYear: number;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ selectedMonth, selectedYear }) => {
  const { formatCurrency, user } = useAuth();
  const [trends, setTrends] = useState<MonthlyTrendData[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setIsLoading(true);
        const [trendsRes, catRes, sumRes] = await Promise.all([
          dashboardApi.getMonthlyTrends(),
          dashboardApi.getCategories({ month: selectedMonth, year: selectedYear }),
          dashboardApi.getSummary({ month: selectedMonth, year: selectedYear }),
        ]);
        setTrends(trendsRes);
        setCategories(catRes.categories || []);
        setSummary(sumRes);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [selectedMonth, selectedYear]);

  const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const handleDownloadReport = () => {
    if (!summary) return;
    const reportText = `
========================================
   SMART EXPENSE TRACKER - REPORT
   Period: ${monthNames[selectedMonth]} ${selectedYear}
   User: ${user?.name} (${user?.email})
========================================

1. FINANCIAL SUMMARY
----------------------------------------
- Total Income:      ${formatCurrency(summary.totalIncome)}
- Total Expenses:    ${formatCurrency(summary.totalExpenses)}
- Net Balance:       ${formatCurrency(summary.totalBalance)}
- Monthly Budget:    ${formatCurrency(summary.monthlyBudget)}
- Remaining Budget:  ${formatCurrency(summary.remainingBudget)}
- Budget Used:       ${summary.budgetUsagePercentage}%
- Avg Daily Spend:   ${formatCurrency(summary.avgDailySpend)} / day
${summary.largestExpense ? `- Largest Expense:   ${formatCurrency(summary.largestExpense.amount)} (${summary.largestExpense.description} - ${summary.largestExpense.category})` : ''}

2. EXPENSES BY CATEGORY
----------------------------------------
${categories.map((c) => `${c.category.padEnd(20, ' ')} : ${formatCurrency(c.amount)} (${c.percentage}% - ${c.count} txs)`).join('\n')}

========================================
Generated on: ${new Date().toLocaleString('en-IN')}
========================================
`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expense_report_${monthNames[selectedMonth]}_${selectedYear}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const savingsRate = summary && summary.totalIncome > 0
    ? Math.max(0, Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100))
    : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E2D9] shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-[#6B705C] uppercase tracking-wider">
            {monthNames[selectedMonth]} {selectedYear} Financial Analytics
          </span>
          <h2 className="text-xl font-bold text-[#4A4E31] mt-0.5">
            Spending &amp; Cash Flow Analytics
          </h2>
          <p className="text-xs text-[#7F7C73] mt-1 max-w-xl">
            In-depth category distributions, monthly comparison benchmarks, and cash flow velocity reports.
          </p>
        </div>

        <button
          onClick={handleDownloadReport}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
        >
          <Download className="w-4 h-4" />
          <span>Download Text Report</span>
        </button>
      </div>

      {/* Analytics KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-[#E5E2D9] shadow-sm">
          <p className="text-xs font-bold text-[#7F7C73] uppercase">Savings Rate</p>
          <h3 className="text-2xl font-bold text-[#4A4E31] mt-1">
            {savingsRate}%
          </h3>
          <p className="text-xs text-[#7F7C73] mt-1">
            {savingsRate >= 20 ? '🎯 Meets 50/30/20 benchmark' : 'Target at least 20% savings'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E5E2D9] shadow-sm">
          <p className="text-xs font-bold text-[#7F7C73] uppercase">Avg Daily Velocity</p>
          <h3 className="text-2xl font-bold text-[#2D2D2D] mt-1">
            {formatCurrency(summary?.avgDailySpend || 0)}
          </h3>
          <p className="text-xs text-[#7F7C73] mt-1">Per day spending in {monthNames[selectedMonth]}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E5E2D9] shadow-sm">
          <p className="text-xs font-bold text-[#7F7C73] uppercase">Top Category</p>
          <h3 className="text-2xl font-bold text-[#8B4513] mt-1 truncate">
            {categories[0]?.category || 'N/A'}
          </h3>
          <p className="text-xs text-[#7F7C73] mt-1">
            {categories[0] ? `${formatCurrency(categories[0].amount)} (${categories[0].percentage}%)` : 'No expenses logged'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-[#E5E2D9] shadow-sm">
          <p className="text-xs font-bold text-[#7F7C73] uppercase">Total Categories</p>
          <h3 className="text-2xl font-bold text-[#6B705C] mt-1">
            {categories.length}
          </h3>
          <p className="text-xs text-[#7F7C73] mt-1">Active spending channels</p>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MonthlyComparisonChart data={trends} />
        </div>
        <div className="lg:col-span-1">
          <CategoryPieChart categories={categories} totalExpense={summary?.totalExpenses || 0} />
        </div>
      </div>

      {/* Category Breakdown Ranked Table */}
      <div className="bg-white rounded-3xl p-6 border border-[#E5E2D9] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-[#4A4E31]">Category Ranked Breakdown</h3>
            <p className="text-xs text-[#7F7C73]">Ranked by highest percentage of monthly spend</p>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="text-xs text-[#7F7C73] text-center py-8">No expenses logged for this month.</p>
        ) : (
          <div className="space-y-3">
            {categories.map((c, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-[#FBFBFA] border border-[#E5E2D9] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#F2F0E9] text-[#4A4E31] font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-[#2D2D2D] truncate">{c.category}</h4>
                    <span className="text-[11px] text-[#7F7C73]">{c.count} transactions</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right shrink-0">
                  <div className="w-24 sm:w-36 bg-[#F2F0E9] h-2 rounded-full overflow-hidden hidden sm:block">
                    <div className="h-full rounded-full" style={{ width: `${c.percentage}%`, backgroundColor: c.color }} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#2D2D2D] block">{formatCurrency(c.amount)}</span>
                    <span className="text-[11px] font-bold text-[#7F7C73]">{c.percentage}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
