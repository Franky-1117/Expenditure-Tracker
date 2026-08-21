import React, { useState, useEffect } from 'react';
import { X, WalletCards } from 'lucide-react';
import { Budget } from '../../types/index.ts';
import { DEFAULT_EXPENSE_CATEGORIES } from '../../utils/helpers.ts';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { category: string; amount: number; month: number; year: number }) => Promise<void>;
  initialData?: Budget | null;
  selectedMonth: number;
  selectedYear: number;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  selectedMonth,
  selectedYear,
}) => {
  const [category, setCategory] = useState<string>('Overall');
  const [amount, setAmount] = useState<string>('');
  const [month, setMonth] = useState<number>(selectedMonth);
  const [year, setYear] = useState<number>(selectedYear);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const budgetCategories = ['Overall', ...DEFAULT_EXPENSE_CATEGORIES];

  useEffect(() => {
    if (initialData) {
      setCategory(initialData.category);
      setAmount(initialData.amount.toString());
      setMonth(initialData.month);
      setYear(initialData.year);
    } else {
      setCategory('Overall');
      setAmount('');
      setMonth(selectedMonth);
      setYear(selectedYear);
    }
    setError('');
  }, [initialData, selectedMonth, selectedYear, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid positive budget amount.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        category,
        amount: numAmount,
        month,
        year,
      });
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to save budget.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickLimits = [10000, 20000, 30000, 50000, 75000];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E5E2D9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E2D9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#DDE5B6] text-[#4A4E31]">
              <WalletCards className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#4A4E31]">
              {initialData ? 'Update Budget Limit' : 'Set Monthly Budget'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#7F7C73] hover:text-[#2D2D2D] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs font-semibold rounded-xl bg-[#FAEDCD] text-[#8B4513] border border-[#E5E2D9]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Budget Target Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
            >
              {budgetCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Overall' ? '🎯 Overall Monthly Total Budget' : `📦 ${cat}`}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#7F7C73] mt-1">
              {category === 'Overall'
                ? 'Sets the spending ceiling for all expenses across the entire month.'
                : `Sets an individual spending threshold specifically for ${category}.`}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Budget Limit (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-[#7F7C73]">
                ₹
              </span>
              <input
                type="number"
                step="any"
                required
                placeholder="25000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl pl-10 pr-4 py-3 text-xl font-bold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
              />
            </div>

            {/* Quick amount chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {quickLimits.map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#F2F0E9] text-[#4A4E31] hover:bg-[#E5E2D9] border border-[#E5E2D9] transition-colors cursor-pointer"
                >
                  ₹{amt.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Month / Year */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                Month
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3 py-2 text-xs font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
              >
                {[
                  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
                ].map((m, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3 py-2 text-xs font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
              >
                {[2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E2D9] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#7F7C73] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Update Limit' : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
