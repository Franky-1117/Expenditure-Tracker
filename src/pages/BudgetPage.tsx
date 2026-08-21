import React, { useState, useEffect } from 'react';
import {
  WalletCards,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { budgetApi } from '../services/api.ts';
import { Budget } from '../types/index.ts';
import { BudgetModal } from '../components/budget/BudgetModal.tsx';
import { DeleteConfirmModal } from '../components/transactions/DeleteConfirmModal.tsx';

interface BudgetPageProps {
  selectedMonth: number;
  selectedYear: number;
  onOpenAddTransactionModal: (defaultType?: 'expense') => void;
}

export const BudgetPage: React.FC<BudgetPageProps> = ({
  selectedMonth,
  selectedYear,
  onOpenAddTransactionModal,
}) => {
  const { formatCurrency } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [totalSpent, setTotalSpent] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [budgetToEdit, setBudgetToEdit] = useState<Budget | null>(null);
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fetchBudgets = async () => {
    try {
      setIsLoading(true);
      const res = await budgetApi.getAll({ month: selectedMonth, year: selectedYear });
      setBudgets(res.budgets);
      setTotalSpent(res.totalSpent);
    } catch (err) {
      console.error('Failed to load budgets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [selectedMonth, selectedYear]);

  const handleSaveBudget = async (data: { category: string; amount: number; month: number; year: number }) => {
    await budgetApi.createOrUpdate(data);
    await fetchBudgets();
  };

  const handleDeleteBudget = async () => {
    if (!budgetToDelete) return;
    try {
      setIsDeleting(true);
      await budgetApi.delete(budgetToDelete.id);
      setBudgets((prev) => prev.filter((b) => b.id !== budgetToDelete.id));
      setBudgetToDelete(null);
    } catch (err) {
      console.error('Failed to delete budget:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const overallBudget = budgets.find((b) => b.category.toLowerCase() === 'overall');
  const categoryBudgets = budgets.filter((b) => b.category.toLowerCase() !== 'overall');

  const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E2D9] shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-[#6B705C] uppercase tracking-wider">
            {monthNames[selectedMonth]} {selectedYear}
          </span>
          <h2 className="text-xl font-bold text-[#4A4E31] mt-0.5">
            Budget Management &amp; Limits
          </h2>
          <p className="text-xs text-[#7F7C73] mt-1 max-w-xl">
            Set monthly ceiling targets and category limits. Automated alerts fire at 70%, 90%, and 100%+ spending.
          </p>
        </div>

        <button
          onClick={() => {
            setBudgetToEdit(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Set New Budget</span>
        </button>
      </div>

      {/* Overall Monthly Budget Card */}
      {overallBudget ? (
        <div className="bg-[#4A4E31] text-white rounded-3xl p-6 sm:p-8 border border-[#3E4229] shadow-md relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#DDE5B6]">
                  🎯 Overall Monthly Ceiling
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    (overallBudget.percentage || 0) >= 100
                      ? 'bg-[#8B4513] text-white'
                      : (overallBudget.percentage || 0) >= 90
                      ? 'bg-[#FAEDCD] text-[#8B4513]'
                      : 'bg-[#DDE5B6] text-[#4A4E31]'
                  }`}
                >
                  {overallBudget.percentage}% Used
                </span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-black mt-2 tracking-tight text-white">
                {formatCurrency(overallBudget.amount)}
              </h3>
              <p className="text-xs text-[#E9EDC9] mt-1">
                Total monthly expenses spent: <strong className="text-white">{formatCurrency(overallBudget.spent || 0)}</strong>
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-left md:text-right">
                <p className="text-xs text-[#CCD5AE] font-medium">Remaining Budget Allowance</p>
                <h4 className={`text-2xl font-bold mt-1 ${(overallBudget.remaining || 0) > 0 ? 'text-[#DDE5B6]' : 'text-[#FAEDCD]'}`}>
                  {formatCurrency(overallBudget.remaining || 0)}
                </h4>
              </div>
              <button
                onClick={() => {
                  setBudgetToEdit(overallBudget);
                  setIsModalOpen(true);
                }}
                className="p-2.5 rounded-xl bg-[#3E4229] hover:bg-[#343722] text-[#E9EDC9] border border-[#525737] transition-colors cursor-pointer"
                title="Edit overall budget"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-6 pt-4 border-t border-[#525737]">
            <div className="w-full bg-[#3E4229] h-3.5 rounded-full overflow-hidden p-0.5 border border-[#525737]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  (overallBudget.percentage || 0) >= 100
                    ? 'bg-[#8B4513]'
                    : (overallBudget.percentage || 0) >= 90
                    ? 'bg-[#FAEDCD]'
                    : 'bg-[#DDE5B6]'
                }`}
                style={{ width: `${Math.min(100, overallBudget.percentage || 0)}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#FBFBFA] border-2 border-dashed border-[#E5E2D9] rounded-3xl p-8 text-center">
          <WalletCards className="w-10 h-10 text-[#7F7C73] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#4A4E31]">No Overall Monthly Budget Configured</h3>
          <p className="text-xs text-[#7F7C73] mt-1 max-w-md mx-auto">
            Set an overall monthly spending threshold (e.g. ₹25,000) to activate auto-tracking and alert warnings.
          </p>
          <button
            onClick={() => {
              setBudgetToEdit(null);
              setIsModalOpen(true);
            }}
            className="mt-4 px-4 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Set Overall Budget
          </button>
        </div>
      )}

      {/* Category-Specific Budgets Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-[#4A4E31]">
              Category Budgets &amp; Spending Limits
            </h3>
            <p className="text-xs text-[#7F7C73]">
              Individual envelopes for Food, Shopping, Transport, Rent, Entertainment, etc.
            </p>
          </div>

          <button
            onClick={() => {
              setBudgetToEdit(null);
              setIsModalOpen(true);
            }}
            className="text-xs font-bold text-[#6B705C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Category Limit
          </button>
        </div>

        {categoryBudgets.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-[#E5E2D9] text-center shadow-sm">
            <p className="text-sm font-semibold text-[#4A4E31]">
              No category-specific budgets set for {monthNames[selectedMonth]}.
            </p>
            <p className="text-xs text-[#7F7C73] mt-1">
              Add individual limits (e.g., Food ₹5,000, Transport ₹3,000) to get granular budget alerts.
            </p>
            <button
              onClick={() => {
                setBudgetToEdit(null);
                setIsModalOpen(true);
              }}
              className="mt-4 px-4 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Create Category Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryBudgets.map((b) => {
              const pct = b.percentage || 0;
              const isExceeded = pct >= 100;
              const isCritical = pct >= 90;
              const isWarning = pct >= 70;

              return (
                <div
                  key={b.id}
                  className={`bg-white rounded-3xl p-5 border shadow-sm transition-all ${
                    isExceeded
                      ? 'border-[#8B4513]'
                      : isCritical
                      ? 'border-[#FAEDCD]'
                      : 'border-[#E5E2D9]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#4A4E31] block">
                        {b.category}
                      </span>
                      <h4 className="text-xl font-bold text-[#2D2D2D] mt-1">
                        {formatCurrency(b.amount)}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setBudgetToEdit(b);
                          setIsModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#6B705C] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
                        title="Edit limit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setBudgetToDelete(b)}
                        className="p-1.5 rounded-lg text-[#8B4513] hover:bg-[#FAEDCD] transition-colors cursor-pointer"
                        title="Delete limit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Spent vs Remaining numbers */}
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-[#7F7C73]">
                      Spent: <strong className="text-[#2D2D2D] font-bold">{formatCurrency(b.spent || 0)}</strong>
                    </span>
                    <span className="text-[#7F7C73]">
                      Remaining: <strong className={b.remaining === 0 ? 'text-[#8B4513] font-bold' : 'text-[#4A4E31] font-bold'}>{formatCurrency(b.remaining || 0)}</strong>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2 w-full bg-[#F2F0E9] h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExceeded
                          ? 'bg-[#8B4513]'
                          : isCritical
                          ? 'bg-[#DDA15E]'
                          : isWarning
                          ? 'bg-[#DDE5B6]'
                          : 'bg-[#6B705C]'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>

                  {/* Status badge and helper message */}
                  <div className="mt-3 pt-3 border-t border-[#E5E2D9] flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isExceeded
                          ? 'bg-[#FAEDCD] text-[#8B4513]'
                          : isCritical
                          ? 'bg-[#FAEDCD] text-[#8B4513]'
                          : 'bg-[#DDE5B6] text-[#4A4E31]'
                      }`}
                    >
                      {pct}% Used {isExceeded ? '(Exceeded)' : isCritical ? '(Critical)' : isWarning ? '(Warning)' : '(Healthy)'}
                    </span>

                    <button
                      onClick={() => onOpenAddTransactionModal('expense')}
                      className="text-[11px] font-semibold text-[#6B705C] hover:text-[#4A4E31] flex items-center gap-0.5 cursor-pointer"
                    >
                      + Log expense
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Budget Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setBudgetToEdit(null);
        }}
        onSubmit={handleSaveBudget}
        initialData={budgetToEdit}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={Boolean(budgetToDelete)}
        title="Delete Budget Limit?"
        message={`Are you sure you want to remove the ${budgetToDelete?.category} budget limit (${formatCurrency(budgetToDelete?.amount || 0)})?`}
        confirmLabel="Remove Limit"
        onConfirm={handleDeleteBudget}
        onCancel={() => setBudgetToDelete(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};
