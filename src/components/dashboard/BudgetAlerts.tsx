import React from 'react';
import { AlertTriangle, AlertCircle, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BudgetAlert } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface BudgetAlertsProps {
  alerts: BudgetAlert[];
  onNavigateToBudgets: () => void;
}

export const BudgetAlerts: React.FC<BudgetAlertsProps> = ({ alerts, onNavigateToBudgets }) => {
  const { formatCurrency } = useAuth();

  if (!alerts || alerts.length === 0) {
    return (
      <div className="bg-[#DDE5B6]/50 border border-[#CCD5AE] rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#DDE5B6] text-[#4A4E31]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#4A4E31]">
              Budgets Healthy
            </h4>
            <p className="text-xs text-[#6B705C]">
              All category spendings are currently within safe limits (&lt; 70% used).
            </p>
          </div>
        </div>
        <button
          onClick={onNavigateToBudgets}
          className="text-xs font-bold text-[#4A4E31] hover:text-[#6B705C] hover:underline flex items-center gap-1 cursor-pointer"
        >
          View Budgets <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {alerts.map((alert, idx) => {
        const isExceeded = alert.level === 'exceeded_100';
        const isCritical = alert.level === 'danger_90';

        const bgStyle = isExceeded
          ? 'bg-[#FAEDCD] border-[#E5E2D9] text-[#8B4513]'
          : isCritical
          ? 'bg-[#FFFAEB] border-[#FEF3C7] text-[#92400E]'
          : 'bg-[#F2F0E9] border-[#E5E2D9] text-[#6B705C]';

        const iconColor = isExceeded
          ? 'text-white bg-[#8B4513]'
          : isCritical
          ? 'text-white bg-[#F59E0B]'
          : 'text-white bg-[#6B705C]';

        const Icon = isExceeded ? ShieldAlert : isCritical ? AlertCircle : AlertTriangle;

        return (
          <div
            key={idx}
            className={`border rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm transition-all ${bgStyle}`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl shrink-0 ${iconColor}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">
                    {alert.category} Budget Alert
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      isExceeded
                        ? 'bg-[#8B4513] text-white'
                        : isCritical
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#6B705C] text-white'
                    }`}
                  >
                    {alert.percentage}% Spent
                  </span>
                </div>
                <p className="text-xs opacity-90 mt-1 leading-relaxed">
                  Spent {formatCurrency(alert.spentAmount)} of {formatCurrency(alert.budgetAmount)} limit.
                  {isExceeded && ' You have exceeded this category budget.'}
                </p>
              </div>
            </div>

            <button
              onClick={onNavigateToBudgets}
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white shadow-sm border border-[#E5E2D9] text-[#4A4E31] hover:bg-[#F2F0E9] transition-colors flex items-center gap-1.5 shrink-0 self-end sm:self-center cursor-pointer"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
