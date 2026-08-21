import React from 'react';
import {
  Bell,
  Calendar,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface NavbarProps {
  currentTab?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  selectedMonth: number;
  selectedYear: number;
  setSelectedMonth?: (m: number) => void;
  onMonthChange?: (m: number) => void;
  setSelectedYear?: (y: number) => void;
  onYearChange?: (y: number) => void;
  onOpenAddModal: (defaultType: 'income' | 'expense') => void;
  alertCount?: number;
  onToggleAlerts?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  activeTab,
  selectedMonth,
  selectedYear,
  setSelectedMonth,
  onMonthChange,
  setSelectedYear,
  onYearChange,
  onOpenAddModal,
  alertCount = 0,
  onToggleAlerts,
}) => {
  const { user } = useAuth();
  const tab = activeTab || currentTab || 'dashboard';

  const handleMonthChange = (val: number) => {
    if (onMonthChange) onMonthChange(val);
    if (setSelectedMonth) setSelectedMonth(val);
  };

  const handleYearChange = (val: number) => {
    if (onYearChange) onYearChange(val);
    if (setSelectedYear) setSelectedYear(val);
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  const getTitle = () => {
    switch (tab) {
      case 'dashboard':
        return 'Financial Overview';
      case 'transactions':
        return 'Transaction History';
      case 'budget':
        return 'Budget Limits';
      case 'analytics':
        return 'Expense Analytics';
      case 'goals':
        return 'Savings Goals';
      case 'profile':
        return 'Account & Profile';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="bg-white border-b border-[#E5E2D9] sticky top-0 z-30 px-4 lg:px-8 py-3.5 flex items-center justify-between">
      {/* Page Title & Mobile Brand */}
      <div className="flex items-center gap-3">
        <div className="lg:hidden w-8 h-8 rounded-lg bg-[#6B705C] flex items-center justify-center text-white font-bold shadow-sm">
          <TrendingUp className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div>
          <h2 className="text-lg lg:text-xl font-bold text-[#4A4E31] capitalize">
            {getTitle()}
          </h2>
          <p className="hidden sm:block text-xs text-[#7F7C73]">
            Welcome back, {user?.name || 'User'}
          </p>
        </div>
      </div>

      {/* Action Controls & Selectors */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Month Selector */}
        <div className="flex items-center bg-[#F2F0E9] rounded-xl px-2.5 py-1.5 border border-[#E5E2D9] text-xs font-medium text-[#2D2D2D]">
          <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#6B705C]" />
          <select
            value={selectedMonth}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            className="bg-transparent focus:outline-none cursor-pointer pr-1 text-[#2D2D2D] font-medium"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value} className="bg-white text-[#2D2D2D]">
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="bg-transparent focus:outline-none cursor-pointer pl-1 border-l border-[#E5E2D9] text-[#2D2D2D] font-medium"
          >
            {[2025, 2026, 2027].map((y) => (
              <option key={y} value={y} className="bg-white text-[#2D2D2D]">
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Notifications / Alert Trigger */}
        {onToggleAlerts && (
          <button
            onClick={onToggleAlerts}
            className="relative p-2 rounded-xl text-[#7F7C73] hover:text-[#6B705C] hover:bg-[#F2F0E9] border border-[#E5E2D9] transition-colors cursor-pointer"
            title="Budget Alerts"
          >
            <Bell className="w-4 h-4" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#8B4513] text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                {alertCount}
              </span>
            )}
          </button>
        )}

        {/* Quick Add Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenAddModal('income')}
            className="hidden md:inline-flex items-center gap-1 bg-[#DDE5B6] text-[#4A4E31] hover:bg-[#CCD5AE] border border-[#CCD5AE] text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-[#6B705C]" />
            <span>+ Income</span>
          </button>
          <button
            onClick={() => onOpenAddModal('expense')}
            className="inline-flex items-center gap-1 bg-[#6B705C] hover:bg-[#5A5E4D] text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+ Expense</span>
          </button>
        </div>
      </div>
    </header>
  );
};
