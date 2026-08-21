import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  Calendar,
  CheckCircle2,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext.tsx';
import { goalApi } from '../services/api.ts';
import { FinancialGoal } from '../types/index.ts';
import { formatDate } from '../utils/helpers.ts';
import { GoalModal } from '../components/goals/GoalModal.tsx';
import { DeleteConfirmModal } from '../components/transactions/DeleteConfirmModal.tsx';

export const GoalsPage: React.FC = () => {
  const { formatCurrency } = useAuth();
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [goalToEdit, setGoalToEdit] = useState<FinancialGoal | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'add_funds'>('create');
  const [goalToDelete, setGoalToDelete] = useState<FinancialGoal | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fetchGoals = async () => {
    try {
      setIsLoading(true);
      const res = await goalApi.getAll();
      setGoals(res);
    } catch (err) {
      console.error('Failed to load goals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleSaveGoal = async (data: any) => {
    if (goalToEdit && (modalMode === 'edit' || modalMode === 'add_funds')) {
      await goalApi.update(goalToEdit.id, data);
    } else {
      await goalApi.create(data);
    }
    await fetchGoals();
  };

  const handleDeleteGoal = async () => {
    if (!goalToDelete) return;
    try {
      setIsDeleting(true);
      await goalApi.delete(goalToDelete.id);
      setGoals((prev) => prev.filter((g) => g.id !== goalToDelete.id));
      setGoalToDelete(null);
    } catch (err) {
      console.error('Failed to delete goal:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);
  const overallProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#E5E2D9] shadow-sm">
        <div>
          <span className="text-[11px] font-bold text-[#6B705C] uppercase tracking-wider">
            Savings &amp; Milestones
          </span>
          <h2 className="text-xl font-bold text-[#4A4E31] mt-0.5">
            Financial Savings Goals
          </h2>
          <p className="text-xs text-[#7F7C73] mt-1 max-w-xl">
            Save towards major purchases, rainy day emergency reserves, travel trips, and gadgets.
          </p>
        </div>

        <button
          onClick={() => {
            setGoalToEdit(null);
            setModalMode('create');
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* Overview Card */}
      <div className="bg-[#4A4E31] text-white rounded-3xl p-6 border border-[#3E4229] shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div>
            <span className="text-xs font-bold text-[#DDE5B6] uppercase tracking-wider">
              Total Goals Portfolio
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold mt-1 text-white">
              {formatCurrency(totalSaved)} <span className="text-xs text-[#CCD5AE] font-normal">saved of {formatCurrency(totalTarget)}</span>
            </h3>
          </div>

          <div className="md:col-span-2">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[#E9EDC9]">Overall Milestone Completion</span>
              <span className="text-[#DDE5B6] font-bold">{overallProgress}%</span>
            </div>
            <div className="w-full bg-[#3E4229] h-3 rounded-full overflow-hidden p-0.5 border border-[#525737]">
              <div
                className="h-full bg-[#DDE5B6] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, overallProgress)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E5E2D9] text-center shadow-sm">
          <Target className="w-10 h-10 text-[#7F7C73] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#4A4E31]">No Savings Goals Set</h3>
          <p className="text-xs text-[#7F7C73] mt-1 max-w-sm mx-auto">
            Create a goal like "Emergency Fund", "New Laptop", or "Goa Vacation" to start saving.
          </p>
          <button
            onClick={() => {
              setGoalToEdit(null);
              setModalMode('create');
              setIsModalOpen(true);
            }}
            className="mt-4 px-4 py-2 bg-[#6B705C] hover:bg-[#5A5E4D] text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
            const isCompleted = g.currentAmount >= g.targetAmount;
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);

            return (
              <div
                key={g.id}
                className="bg-white rounded-3xl p-6 border border-[#E5E2D9] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#6B705C] uppercase tracking-wider">
                        {g.category || 'Savings'}
                      </span>
                      <h4 className="text-base font-bold text-[#4A4E31] mt-0.5">
                        {g.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setGoalToEdit(g);
                          setModalMode('edit');
                          setIsModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-[#6B705C] hover:bg-[#F2F0E9] transition-colors cursor-pointer"
                        title="Edit goal"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setGoalToDelete(g)}
                        className="p-1.5 rounded-lg text-[#8B4513] hover:bg-[#FAEDCD] transition-colors cursor-pointer"
                        title="Delete goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Amounts */}
                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-bold text-[#2D2D2D]">
                        {formatCurrency(g.currentAmount)}
                      </span>
                      <span className="text-xs text-[#7F7C73] ml-1">of {formatCurrency(g.targetAmount)}</span>
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isCompleted
                          ? 'bg-[#DDE5B6] text-[#4A4E31]'
                          : 'bg-[#F2F0E9] text-[#7F7C73]'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 w-full bg-[#F2F0E9] h-3 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: g.color || '#6B705C' }}
                    />
                  </div>

                  {/* Target date info */}
                  <div className="mt-3 flex items-center justify-between text-xs text-[#7F7C73]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Target: {formatDate(g.targetDate)}
                    </span>
                    <span>
                      {isCompleted ? (
                        <strong className="text-[#4A4E31] font-bold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Reached!
                        </strong>
                      ) : (
                        `${formatCurrency(remaining)} left`
                      )}
                    </span>
                  </div>
                </div>

                {/* Deposit action button */}
                <div className="mt-5 pt-3 border-t border-[#E5E2D9]">
                  <button
                    onClick={() => {
                      setGoalToEdit(g);
                      setModalMode('add_funds');
                      setIsModalOpen(true);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-[#F2F0E9] hover:bg-[#E5E2D9] text-[#4A4E31] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Deposit Savings</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setGoalToEdit(null);
        }}
        onSubmit={handleSaveGoal}
        initialData={goalToEdit}
        mode={modalMode}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={Boolean(goalToDelete)}
        title="Delete Savings Goal?"
        message={`Are you sure you want to remove the goal "${goalToDelete?.title}" (${formatCurrency(goalToDelete?.currentAmount || 0)} / ${formatCurrency(goalToDelete?.targetAmount || 0)})?`}
        confirmLabel="Delete Goal"
        onConfirm={handleDeleteGoal}
        onCancel={() => setGoalToDelete(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};
