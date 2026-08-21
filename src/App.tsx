import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { TransactionsPage } from './pages/TransactionsPage.tsx';
import { BudgetPage } from './pages/BudgetPage.tsx';
import { AnalyticsPage } from './pages/AnalyticsPage.tsx';
import { GoalsPage } from './pages/GoalsPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { Navbar } from './components/layout/Navbar.tsx';
import { MobileNav } from './components/layout/MobileNav.tsx';
import { TransactionModal } from './components/transactions/TransactionModal.tsx';
import { Transaction, TransactionType, PaymentMethod } from './types/index.ts';
import { transactionApi } from './services/api.ts';
import { RefreshCw } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Dark mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Global Month/Year selection (defaults to current period)
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());

  // Transaction Modal state
  const [isTxModalOpen, setIsTxModalOpen] = useState<boolean>(false);
  const [txModalDefaultType, setTxModalDefaultType] = useState<TransactionType>('expense');
  const [txToEdit, setTxToEdit] = useState<Transaction | null>(null);

  // Key to force refresh child pages when data changes
  const [refreshKey, setRefreshKey] = useState<number>(0);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleOpenAddModal = (defaultType: TransactionType = 'expense') => {
    setTxToEdit(null);
    setTxModalDefaultType(defaultType);
    setIsTxModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setTxToEdit(tx);
    setTxModalDefaultType(tx.type);
    setIsTxModalOpen(true);
  };

  const handleSaveTransaction = async (data: {
    description: string;
    amount: number;
    type: TransactionType;
    category: string;
    date: string;
    paymentMethod?: PaymentMethod;
    notes?: string;
    isRecurring?: boolean;
  }) => {
    if (txToEdit) {
      await transactionApi.update(txToEdit.id, data);
    } else {
      await transactionApi.create(data);
    }
    // Increment refresh key to notify active views
    setRefreshKey((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-400">Initializing Smart Expense Tracker...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return authView === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthView('login')} />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenAddModal={handleOpenAddModal}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
        />

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 md:pb-8">
          {activeTab === 'dashboard' && (
            <DashboardPage
              key={`dash-${refreshKey}-${selectedMonth}-${selectedYear}`}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              onNavigateToTab={setActiveTab}
              onOpenAddModal={handleOpenAddModal}
              onEditTransaction={handleEditTransaction}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsPage
              key={`tx-${refreshKey}-${selectedMonth}-${selectedYear}`}
              onOpenAddModal={handleOpenAddModal}
              onEditTransaction={handleEditTransaction}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetPage
              key={`budget-${refreshKey}-${selectedMonth}-${selectedYear}`}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              onOpenAddTransactionModal={() => handleOpenAddModal('expense')}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPage
              key={`analytics-${refreshKey}-${selectedMonth}-${selectedYear}`}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsPage key={`goals-${refreshKey}`} />
          )}

          {activeTab === 'profile' && (
            <ProfilePage />
          )}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <MobileNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenAddModal={handleOpenAddModal}
        />
      </div>

      {/* Global Transaction Creation & Edit Modal */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setTxToEdit(null);
        }}
        onSubmit={handleSaveTransaction}
        initialData={txToEdit}
        defaultType={txModalDefaultType}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
