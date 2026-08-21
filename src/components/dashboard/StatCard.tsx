import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  amount: string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'emerald' | 'rose' | 'indigo' | 'amber' | 'slate';
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  };
  progress?: {
    value: number; // 0-100
    label?: string;
  };
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  amount,
  subtitle,
  icon: Icon,
  variant = 'slate',
  trend,
  progress,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'emerald':
        return {
          iconBg: 'bg-[#DDE5B6] text-[#4A4E31] border border-[#CCD5AE]',
          accent: 'text-[#4A4E31]',
          isSpecialBg: false,
        };
      case 'rose':
        return {
          iconBg: 'bg-[#FAEDCD] text-[#8B4513] border border-[#E5E2D9]',
          accent: 'text-[#8B4513]',
          isSpecialBg: false,
        };
      case 'indigo':
        return {
          iconBg: 'bg-[#F2F0E9] text-[#6B705C] border border-[#E5E2D9]',
          accent: 'text-[#6B705C]',
          isSpecialBg: false,
        };
      case 'amber':
        return {
          iconBg: 'bg-[#DDE5B6] text-[#4A4E31] border border-[#CCD5AE]',
          accent: 'text-[#6B705C]',
          isSpecialBg: true,
        };
      default:
        return {
          iconBg: 'bg-[#F2F0E9] text-[#7F7C73] border border-[#E5E2D9]',
          accent: 'text-[#2D2D2D]',
          isSpecialBg: false,
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      className={`rounded-2xl p-5 border border-[#E5E2D9] shadow-sm transition-all hover:shadow-md ${
        styles.isSpecialBg ? 'bg-[#F2F0E9]' : 'bg-white'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7F7C73] mb-1">
            {title}
          </p>
          <h3 className={`text-2xl lg:text-3xl font-bold tracking-tight mt-1 ${styles.accent}`}>
            {amount}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${styles.iconBg}`}>
          <Icon className="w-5 h-5 stroke-[2.2]" />
        </div>
      </div>

      {progress && (
        <div className="mt-3">
          <div className="flex justify-between text-xs font-medium text-[#7F7C73] mb-1">
            <span>{progress.label || 'Budget Used'}</span>
            <span className="font-semibold text-[#4A4E31]">{progress.value}%</span>
          </div>
          <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                progress.value >= 100
                  ? 'bg-[#8B4513]'
                  : progress.value >= 90
                  ? 'bg-[#D4A373]'
                  : progress.value >= 70
                  ? 'bg-[#ADC178]'
                  : 'bg-[#A3B18A]'
              }`}
              style={{ width: `${Math.min(100, progress.value)}%` }}
            />
          </div>
        </div>
      )}

      {subtitle && (
        <p className="mt-2 text-xs text-[#7F7C73] flex items-center gap-1">
          {subtitle}
        </p>
      )}

      {trend && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span
            className={`inline-flex items-center font-bold px-2 py-0.5 rounded-md ${
              trend.isPositive
                ? 'bg-[#DDE5B6] text-[#4A4E31]'
                : 'bg-[#FAEDCD] text-[#8B4513]'
            }`}
          >
            {trend.isPositive ? (
              <TrendingUp className="w-3 h-3 mr-1 text-[#6B705C]" />
            ) : (
              <TrendingDown className="w-3 h-3 mr-1 text-[#8B4513]" />
            )}
            {trend.value}
          </span>
          <span className="text-[#7F7C73]">{trend.label || 'vs last month'}</span>
        </div>
      )}
    </div>
  );
};
