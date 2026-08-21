import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  Download,
  Trash2,
  Edit2,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  X,
  CheckCircle2,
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
import { transactionApi } from '../services/api.ts';
import { Transaction, TransactionType } from '../types/index.ts';
import { formatDate, exportTransactionsToCSV, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../utils/helpers.ts';
import { DeleteConfirmModal } from '../components/transactions/DeleteConfirmModal.tsx';

interface TransactionsPageProps {
  onOpenAddModal: (defaultType?: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  onOpenAddModal,
  onEditTransaction,
}) => {
  const { formatCurrency } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('all'); // all, income, expense
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('date');
  const [sortOrder, setSortOrder] = useState<string>('desc');

  // Deletion State
  const [txToDelete, setTxToDelete] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const res = await transactionApi.getAll({
        search: search.trim() || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy,
        sortOrder,
      });

      setTransactions(res.transactions);
      setTotalCount(res.total);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [typeFilter, categoryFilter, startDate, endDate, sortBy, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTransactions();
  };

  const handleClearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date');
    setSortOrder('desc');
  };

  const handleDeleteConfirm = async () => {
    if (!txToDelete) return;
    try {
      setIsDeleting(true);
      await transactionApi.delete(txToDelete.id);
      setTransactions((prev) => prev.filter((t) => t.id !== txToDelete.id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      setTxToDelete(null);
    } catch (err) {
      console.error('Failed to delete transaction:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered totals
  const filteredIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredBalance = filteredIncome - filteredExpense;

  const allCategories = ['all', ...Array.from(new Set([...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES]))];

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

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E2D9] shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-[#4A4E31]">
            All Transactions
          </h2>
          <p className="text-xs text-[#7F7C73] mt-0.5">
            Showing {transactions.length} of {totalCount} records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportTransactionsToCSV(transactions)}
            disabled={transactions.length === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F2F0E9] hover:bg-[#E5E2D9] text-[#4A4E31] border border-[#E5E2D9] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#6B705C]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => onOpenAddModal('expense')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Filtered Quick Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#DDE5B6]/50 border border-[#CCD5AE] p-4 rounded-2xl">
          <p className="text-[11px] font-bold text-[#4A4E31] uppercase">Filtered Income</p>
          <h4 className="text-xl font-bold text-[#4A4E31] mt-1">
            +{formatCurrency(filteredIncome)}
          </h4>
        </div>
        <div className="bg-[#FAEDCD] border border-[#E5E2D9] p-4 rounded-2xl">
          <p className="text-[11px] font-bold text-[#8B4513] uppercase">Filtered Expenses</p>
          <h4 className="text-xl font-bold text-[#8B4513] mt-1">
            -{formatCurrency(filteredExpense)}
          </h4>
        </div>
        <div className="bg-[#F2F0E9] border border-[#E5E2D9] p-4 rounded-2xl">
          <p className="text-[11px] font-bold text-[#7F7C73] uppercase">Net Filtered Cash Flow</p>
          <h4 className={`text-xl font-bold mt-1 ${filteredBalance >= 0 ? 'text-[#4A4E31]' : 'text-[#8B4513]'}`}>
            {formatCurrency(filteredBalance)}
          </h4>
        </div>
      </div>

      {/* Search & Multi-Filters Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-[#E5E2D9] shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search description, category, or payment method..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-[#6B705C] hover:bg-[#5A5E4D] text-white rounded-2xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
          >
            Search
          </button>
        </form>

        {/* Filter controls row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E2D9] text-xs">
          {/* Type Toggle Pills */}
          <div className="flex items-center bg-[#F2F0E9] p-1 rounded-xl border border-[#E5E2D9]">
            {['all', 'income', 'expense'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                  typeFilter === t
                    ? 'bg-white text-[#6B705C] shadow-sm'
                    : 'text-[#7F7C73] hover:text-[#6B705C]'
                }`}
              >
                {t === 'all' ? 'All Types' : t}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center bg-[#F2F0E9] rounded-xl px-3 py-1.5 border border-[#E5E2D9]">
            <span className="text-[#7F7C73] mr-2">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent font-medium text-[#2D2D2D] focus:outline-none cursor-pointer"
            >
              {allCategories.map((c) => (
                <option key={c} value={c} className="bg-white text-[#2D2D2D]">
                  {c === 'all' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          {/* Date range pickers */}
          <div className="flex items-center gap-1.5 bg-[#F2F0E9] rounded-xl px-3 py-1.5 border border-[#E5E2D9]">
            <Calendar className="w-3.5 h-3.5 text-[#6B705C] mr-1" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-[#2D2D2D] focus:outline-none cursor-pointer font-medium"
              title="From date"
            />
            <span className="text-[#7F7C73]">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-[#2D2D2D] focus:outline-none cursor-pointer font-medium"
              title="To date"
            />
          </div>

          {/* Sort selector */}
          <div className="flex items-center bg-[#F2F0E9] rounded-xl px-3 py-1.5 border border-[#E5E2D9]">
            <span className="text-[#7F7C73] mr-2">Sort:</span>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split('-');
                setSortBy(sb);
                setSortOrder(so);
              }}
              className="bg-transparent font-medium text-[#2D2D2D] focus:outline-none cursor-pointer"
            >
              <option value="date-desc" className="bg-white text-[#2D2D2D]">Newest Date</option>
              <option value="date-asc" className="bg-white text-[#2D2D2D]">Oldest Date</option>
              <option value="amount-desc" className="bg-white text-[#2D2D2D]">Highest Amount</option>
              <option value="amount-asc" className="bg-white text-[#2D2D2D]">Lowest Amount</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {(search || typeFilter !== 'all' || categoryFilter !== 'all' || startDate || endDate) && (
            <button
              onClick={handleClearFilters}
              className="px-2.5 py-1.5 text-[#8B4513] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl border border-[#E5E2D9] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-7 h-7 text-[#6B705C] animate-spin mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#7F7C73]">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center px-4">
            <p className="text-base font-bold text-[#4A4E31]">No transactions match your filter criteria.</p>
            <p className="text-xs text-[#7F7C73] mt-1">Try resetting filters or log a new transaction.</p>
            <button
              onClick={() => onOpenAddModal('expense')}
              className="mt-4 px-4 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Record Transaction
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F2F0E9]/70 border-b border-[#E5E2D9] text-[#7F7C73] font-bold">
                <tr>
                  <th className="py-3.5 pl-6">Date</th>
                  <th className="py-3.5">Description</th>
                  <th className="py-3.5">Category</th>
                  <th className="py-3.5">Payment Method</th>
                  <th className="py-3.5 text-right pr-6">Amount</th>
                  <th className="py-3.5 text-center pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D9]/70">
                {transactions.map((tx) => {
                  const Icon = getCategoryIcon(tx.category);
                  const isIncome = tx.type === 'income';

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-[#FBFBFA] transition-colors group"
                    >
                      <td className="py-4 pl-6 text-[#7F7C73] whitespace-nowrap font-medium">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-4 font-semibold text-[#2D2D2D]">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`p-2 rounded-xl shrink-0 ${
                              isIncome
                                ? 'bg-[#DDE5B6] text-[#4A4E31]'
                                : 'bg-[#FAEDCD] text-[#8B4513]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block">{tx.description}</span>
                            {tx.isRecurring && (
                              <span className="inline-block mt-0.5 text-[10px] text-[#4A4E31] font-bold">
                                Monthly Recurring
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#F2F0E9] text-[#4A4E31] text-xs font-semibold border border-[#E5E2D9]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-4 text-[#7F7C73] font-medium">
                        {tx.paymentMethod || 'UPI'}
                      </td>
                      <td
                        className={`py-4 text-right pr-6 font-bold text-sm whitespace-nowrap ${
                          isIncome ? 'text-[#4A4E31]' : 'text-[#8B4513]'
                        }`}
                      >
                        {isIncome ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                      </td>
                      <td className="py-4 text-center pr-6">
                        <div className="flex items-center justify-center gap-1.5 opacity-90 group-hover:opacity-100">
                          <button
                            onClick={() => onEditTransaction(tx)}
                            className="p-1.5 rounded-lg text-[#6B705C] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
                            title="Edit transaction"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setTxToDelete(tx)}
                            className="p-1.5 rounded-lg text-[#8B4513] hover:bg-[#FAEDCD] transition-colors cursor-pointer"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(txToDelete)}
        title="Delete Transaction?"
        message={`Are you sure you want to remove "${txToDelete?.description}" (${formatCurrency(txToDelete?.amount || 0)})? This will update your balances and budget alerts automatically.`}
        confirmLabel="Delete Transaction"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setTxToDelete(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};
