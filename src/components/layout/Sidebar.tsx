import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  WalletCards,
  Target,
  User,
  LogOut,
  Sparkles,
  TrendingUp,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface SidebarProps {
  activeTab?: string;
  currentTab?: string;
  onTabChange?: (tab: string) => void;
  setCurrentTab?: (tab: string) => void;
  onOpenAddModal: (defaultType?: 'income' | 'expense') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  currentTab,
  onTabChange,
  setCurrentTab,
  onOpenAddModal,
}) => {
  const { user, logout } = useAuth();
  const selectedTab = activeTab || currentTab || 'dashboard';
  const handleSelectTab = (tab: string) => {
    if (onTabChange) onTabChange(tab);
    if (setCurrentTab) setCurrentTab(tab);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    { id: 'budget', label: 'Budget Limits', icon: WalletCards },
    { id: 'analytics', label: 'Analytics', icon: PieChart },
    { id: 'goals', label: 'Savings Goals', icon: Target },
    { id: 'profile', label: 'Profile & Settings', icon: User },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#F2F0E9] text-[#2D2D2D] border-r border-[#E5E2D9] min-h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-[#E5E2D9] flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#6B705C] flex items-center justify-center text-white shadow-sm">
          <TrendingUp className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-[#4A4E31] leading-none tracking-tight">SmartExpense</h1>
          <p className="text-xs text-[#7F7C73] font-medium mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#6B705C]" /> Natural Finance
          </p>
        </div>
      </div>

      {/* Quick Action Button */}
      <div className="px-4 py-4 border-b border-[#E5E2D9]/80">
        <button
          onClick={() => onOpenAddModal('expense')}
          className="w-full bg-[#6B705C] hover:bg-[#5A5E4D] active:scale-[0.98] text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer text-sm"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>New Transaction</span>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = selectedTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left cursor-pointer ${
                isActive
                  ? 'bg-white text-[#6B705C] font-bold shadow-sm border border-[#E5E2D9]'
                  : 'text-[#7F7C73] hover:text-[#6B705C] hover:bg-white/60'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-[#6B705C]' : 'text-[#7F7C73]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Weekly Tip Card */}
      <div className="px-4 mb-3">
        <div className="p-4 bg-[#DDE5B6] rounded-2xl border border-[#CCD5AE]/70">
          <p className="text-xs font-bold text-[#6B705C] uppercase tracking-wider mb-1">Weekly Tip</p>
          <p className="text-xs text-[#4A4E31] leading-relaxed">
            Planning groceries and home-cooked meals could save you ₹4,500 this month!
          </p>
        </div>
      </div>

      {/* User Footer & Logout */}
      <div className="p-4 border-t border-[#E5E2D9]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/80 border border-[#E5E2D9] mb-2">
          <div className="w-8 h-8 rounded-full bg-[#DDE5B6] text-[#4A4E31] font-bold flex items-center justify-center text-xs border border-[#CCD5AE]">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#2D2D2D] truncate">{user?.name || 'User'}</p>
            <p className="text-[11px] text-[#7F7C73] truncate">{user?.email || 'user@example.com'}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#8B4513] hover:bg-[#8B4513]/10 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
