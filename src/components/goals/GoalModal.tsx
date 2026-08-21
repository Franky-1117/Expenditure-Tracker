import React, { useState, useEffect } from 'react';
import { X, Target, Sparkles, DollarSign } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FinancialGoal } from '../../types/index.ts';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: string;
    category?: string;
    color?: string;
  }) => Promise<void>;
  initialData?: FinancialGoal | null;
  mode?: 'create' | 'edit' | 'add_funds';
}

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  mode = 'create',
}) => {
  const [title, setTitle] = useState<string>('');
  const [targetAmount, setTargetAmount] = useState<string>('');
  const [currentAmount, setCurrentAmount] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('');
  const [category, setCategory] = useState<string>('Savings');
  const [color, setColor] = useState<string>('#10B981');
  const [depositAmount, setDepositAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const colors = ['#4A4E31', '#6B705C', '#8B4513', '#A5A58D', '#B7B7A4', '#DDA15E'];

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setTargetAmount(initialData.targetAmount.toString());
      setCurrentAmount(initialData.currentAmount.toString());
      setTargetDate(initialData.targetDate);
      setCategory(initialData.category || 'Savings');
      setColor(initialData.color || '#6B705C');
      setDepositAmount('');
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      const nextYear = new Date();
      nextYear.setMonth(nextYear.getMonth() + 6);
      setTargetDate(nextYear.toISOString().split('T')[0]);
      setCategory('Savings');
      setColor('#6B705C');
      setDepositAmount('');
    }
    setError('');
  }, [initialData, mode, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'add_funds') {
      const deposit = parseFloat(depositAmount);
      if (!depositAmount || isNaN(deposit) || deposit <= 0) {
        setError('Please enter a valid deposit amount.');
        return;
      }
      const newTotal = (parseFloat(currentAmount) || 0) + deposit;
      const target = parseFloat(targetAmount);

      try {
        setIsSubmitting(true);
        await onSubmit({
          title,
          targetAmount: target,
          currentAmount: newTotal,
          targetDate,
          category,
          color,
        });

        // Trigger celebratory confetti if goal reached
        if (newTotal >= target) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }

        onClose();
      } catch (err: any) {
        setError('Failed to add funds.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Normal create/edit
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    const target = parseFloat(targetAmount);
    if (!targetAmount || isNaN(target) || target <= 0) {
      setError('Please enter a valid target amount.');
      return;
    }
    if (!targetDate) {
      setError('Please select a target completion date.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        title: title.trim(),
        targetAmount: target,
        currentAmount: parseFloat(currentAmount) || 0,
        targetDate,
        category,
        color,
      });
      onClose();
    } catch (err: any) {
      setError('Failed to save goal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-[#E5E2D9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E2D9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#DDE5B6] text-[#4A4E31]">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-[#4A4E31]">
              {mode === 'add_funds'
                ? `Deposit into "${title}"`
                : initialData
                ? 'Edit Savings Goal'
                : 'Create Savings Goal'}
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

          {mode === 'add_funds' ? (
            <div>
              <p className="text-xs text-[#7F7C73] mb-3">
                Current progress: <strong className="text-[#2D2D2D] font-bold">₹{parseFloat(currentAmount).toLocaleString('en-IN')}</strong> of ₹{parseFloat(targetAmount).toLocaleString('en-IN')}
              </p>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                Deposit Amount (₹) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-[#7F7C73]">₹</span>
                <input
                  type="number"
                  step="any"
                  required
                  autoFocus
                  placeholder="5000"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl pl-10 pr-4 py-3 text-xl font-bold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {[1000, 2500, 5000, 10000].map((amt) => (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => setDepositAmount(amt.toString())}
                    className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#F2F0E9] text-[#4A4E31] hover:bg-[#E5E2D9] border border-[#E5E2D9] cursor-pointer"
                  >
                    +₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                  Goal Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Emergency Fund, New Laptop, Vacation Trip"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                    Target Goal (₹) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="100000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                    Saved so far (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                    Target Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3 py-2 text-xs font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A4E31] mb-1">
                    Category Tag
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-2xl px-3 py-2 text-xs font-semibold text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] cursor-pointer"
                  >
                    <option value="Savings">Savings</option>
                    <option value="Travel">Travel</option>
                    <option value="Gadgets">Gadgets</option>
                    <option value="Vehicle">Vehicle</option>
                    <option value="Home">Home</option>
                    <option value="Education">Education</option>
                  </select>
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-bold text-[#4A4E31] mb-1.5">
                  Theme Color
                </label>
                <div className="flex items-center gap-3">
                  {colors.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                        color === c ? 'scale-125 ring-2 ring-offset-2 ring-[#6B705C]' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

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
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving...' : mode === 'add_funds' ? 'Deposit Funds' : initialData ? 'Update Goal' : 'Create Goal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
