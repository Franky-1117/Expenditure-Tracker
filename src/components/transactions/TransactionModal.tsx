import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, Plus, Check } from 'lucide-react';
import { Transaction, TransactionType } from '../../types/index.ts';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../../utils/helpers.ts';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    type: TransactionType;
    amount: number;
    category: string;
    description: string;
    date: string;
    paymentMethod?: 'UPI' | 'Card' | 'Cash' | 'Net Banking' | 'Other';
    isRecurring?: boolean;
  }) => Promise<void>;
  initialData?: Transaction | null;
  defaultType?: TransactionType;
  customCategories?: string[];
  onAddCustomCategory?: (name: string, type: TransactionType) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  defaultType = 'expense',
  customCategories = [],
  onAddCustomCategory,
}) => {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Cash' | 'Net Banking' | 'Other'>('UPI');
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Custom category input
  const [showNewCatInput, setShowNewCatInput] = useState<boolean>(false);
  const [newCatName, setNewCatName] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setDescription(initialData.description);
      setDate(initialData.date);
      setPaymentMethod(initialData.paymentMethod || 'UPI');
      setIsRecurring(Boolean(initialData.isRecurring));
    } else {
      setType(defaultType);
      setAmount('');
      setCategory(defaultType === 'income' ? DEFAULT_INCOME_CATEGORIES[0] : DEFAULT_EXPENSE_CATEGORIES[0]);
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMethod('UPI');
      setIsRecurring(false);
    }
    setError('');
    setShowNewCatInput(false);
    setNewCatName('');
  }, [initialData, defaultType, isOpen]);

  const categories = type === 'income'
    ? [...DEFAULT_INCOME_CATEGORIES, ...customCategories.filter(c => !DEFAULT_INCOME_CATEGORIES.includes(c))]
    : [...DEFAULT_EXPENSE_CATEGORIES, ...customCategories.filter(c => !DEFAULT_EXPENSE_CATEGORIES.includes(c))];

  const handleAddCategorySubmit = () => {
    if (!newCatName.trim()) return;
    if (onAddCustomCategory) {
      onAddCustomCategory(newCatName.trim(), type);
    }
    setCategory(newCatName.trim());
    setNewCatName('');
    setShowNewCatInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!category.trim()) {
      setError('Please choose or enter a category.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a short description.');
      return;
    }
    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        type,
        amount: numAmount,
        category: category.trim(),
        description: description.trim(),
        date,
        paymentMethod,
        isRecurring,
      });
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to save transaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickAmounts = type === 'income' ? [5000, 10000, 25000, 50000] : [200, 500, 1000, 2000, 5000];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-[#E5E2D9] overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E2D9] flex items-center justify-between">
          <h3 className="font-bold text-lg text-[#4A4E31]">
            {initialData ? 'Edit Transaction' : 'Record Transaction'}
          </h3>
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

          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-[#F2F0E9] p-1.5 rounded-2xl border border-[#E5E2D9]">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                if (!initialData) setCategory(DEFAULT_EXPENSE_CATEGORIES[0]);
              }}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-[#8B4513] text-white shadow-sm'
                  : 'text-[#7F7C73] hover:text-[#2D2D2D]'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Expense (-)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                if (!initialData) setCategory(DEFAULT_INCOME_CATEGORIES[0]);
              }}
              className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-[#4A4E31] text-white shadow-sm'
                  : 'text-[#7F7C73] hover:text-[#2D2D2D]'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Income (+)</span>
            </button>
          </div>

          {/* Amount input with Quick Pills */}
          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Amount (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-[#7F7C73]">
                ₹
              </span>
              <input
                type="number"
                step="any"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl pl-10 pr-4 py-3 text-xl font-bold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
              />
            </div>

            {/* Quick amount chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {quickAmounts.map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#F2F0E9] text-[#4A4E31] hover:bg-[#E5E2D9] border border-[#E5E2D9] transition-colors cursor-pointer"
                >
                  +₹{amt.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#4A4E31]">
                Category *
              </label>
              {!showNewCatInput && (
                <button
                  type="button"
                  onClick={() => setShowNewCatInput(true)}
                  className="text-xs text-[#6B705C] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Custom Category
                </button>
              )}
            </div>

            {showNewCatInput ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g., Pet Care, Gym"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl px-3 py-2 text-xs font-medium text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
                <button
                  type="button"
                  onClick={handleAddCategorySubmit}
                  className="px-3 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewCatInput(false)}
                  className="px-3 py-2 bg-[#F2F0E9] text-[#7F7C73] hover:text-[#2D2D2D] text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Description / Notes *
            </label>
            <input
              type="text"
              required
              placeholder={type === 'income' ? 'e.g., August Salary, Client UI Project' : 'e.g., Grocery at Supermarket, Uber Ride'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
            />
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
              >
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Card">Credit / Debit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Recurring Toggle */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="recurring_checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="w-4 h-4 rounded accent-[#6B705C] border-[#E5E2D9]"
            />
            <label htmlFor="recurring_checkbox" className="text-xs text-[#7F7C73] select-none cursor-pointer">
              Mark as recurring monthly transaction
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-[#E5E2D9] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#7F7C73] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
