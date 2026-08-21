import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  WalletCards,
  PieChart,
  Target,
  Plus,
} from 'lucide-react';

interface MobileNavProps {
  currentTab?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  setCurrentTab?: (tab: string) => void;
  onOpenAddModal: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentTab,
  activeTab,
  onTabChange,
  setCurrentTab,
  onOpenAddModal,
}) => {
  const selectedTab = activeTab || currentTab || 'dashboard';
  const handleSelectTab = (tab: string) => {
    if (onTabChange) onTabChange(tab);
    if (setCurrentTab) setCurrentTab(tab);
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#F2F0E9]/95 backdrop-blur-md border-t border-[#E5E2D9] z-40 px-3 py-2">
      <div className="flex items-center justify-around">
        <button
          onClick={() => handleSelectTab('dashboard')}
          className={`flex flex-col items-center gap-1 p-1 text-[11px] font-medium transition-colors cursor-pointer ${
            selectedTab === 'dashboard' ? 'text-[#6B705C] font-bold' : 'text-[#7F7C73]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => handleSelectTab('transactions')}
          className={`flex flex-col items-center gap-1 p-1 text-[11px] font-medium transition-colors cursor-pointer ${
            selectedTab === 'transactions' ? 'text-[#6B705C] font-bold' : 'text-[#7F7C73]'
          }`}
        >
          <ReceiptText className="w-5 h-5" />
          <span>Transactions</span>
        </button>

        {/* Center Floating Plus Button */}
        <button
          onClick={onOpenAddModal}
          className="w-12 h-12 -mt-5 rounded-full bg-[#6B705C] hover:bg-[#5A5E4D] text-white flex items-center justify-center shadow-lg shadow-[#6B705C]/30 transition-transform active:scale-95 cursor-pointer"
          aria-label="Add Transaction"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => handleSelectTab('budget')}
          className={`flex flex-col items-center gap-1 p-1 text-[11px] font-medium transition-colors cursor-pointer ${
            selectedTab === 'budget' ? 'text-[#6B705C] font-bold' : 'text-[#7F7C73]'
          }`}
        >
          <WalletCards className="w-5 h-5" />
          <span>Budgets</span>
        </button>

        <button
          onClick={() => handleSelectTab('analytics')}
          className={`flex flex-col items-center gap-1 p-1 text-[11px] font-medium transition-colors cursor-pointer ${
            selectedTab === 'analytics' ? 'text-[#6B705C] font-bold' : 'text-[#7F7C73]'
          }`}
        >
          <PieChart className="w-5 h-5" />
          <span>Analytics</span>
        </button>
      </div>
    </div>
  );
};
