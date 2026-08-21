import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { MonthlyTrendData, CategoryBreakdown } from '../../types/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface MonthlyComparisonChartProps {
  data: MonthlyTrendData[];
}

export const MonthlyComparisonChart: React.FC<MonthlyComparisonChartProps> = ({ data }) => {
  const { formatCurrency } = useAuth();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white text-[#2D2D2D] p-3 rounded-xl shadow-lg border border-[#E5E2D9] text-xs">
          <p className="font-bold text-[#4A4E31] mb-1">{label}</p>
          {payload.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-4 py-0.5">
              <span className="flex items-center gap-1.5 font-medium" style={{ color: item.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}:
              </span>
              <span className="font-bold text-[#2D2D2D]">{formatCurrency(item.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base text-[#4A4E31]">Income vs Expenses</h3>
          <p className="text-xs text-[#7F7C73]">Past 6 months cash flow overview</p>
        </div>
      </div>

      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="monthName"
              stroke="#7F7C73"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#E5E2D9' }}
            />
            <YAxis
              stroke="#7F7C73"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', paddingBottom: '10px' }}
            />
            <Bar dataKey="income" name="Income" fill="#6B705C" radius={[6, 6, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expense" name="Expense" fill="#8B4513" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

interface CategoryPieChartProps {
  categories: CategoryBreakdown[];
  totalExpense: number;
}

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ categories, totalExpense }) => {
  const { formatCurrency } = useAuth();

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white text-[#2D2D2D] p-3 rounded-xl shadow-lg border border-[#E5E2D9] text-xs">
          <p className="font-bold mb-1 flex items-center gap-1.5 text-[#4A4E31]">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
            {data.category}
          </p>
          <p className="text-[#2D2D2D] font-bold">{formatCurrency(data.amount)} ({data.percentage}%)</p>
          <p className="text-[#7F7C73] text-[11px] mt-0.5">{data.count} transactions</p>
        </div>
      );
    }
    return null;
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-sm flex flex-col items-center justify-center h-80">
        <p className="text-sm font-semibold text-[#7F7C73]">No expenses recorded for this period.</p>
        <p className="text-xs text-[#7F7C73] mt-1">Add expenses to view category breakdown.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-bold text-base text-[#4A4E31]">Spending by Category</h3>
          <p className="text-xs text-[#7F7C73]">Total: {formatCurrency(totalExpense)}</p>
        </div>
      </div>

      <div className="h-56 sm:h-64 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categories}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="amount"
              nameKey="category"
            >
              {categories.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-semibold text-[#7F7C73]">Expenses</span>
          <span className="text-xs font-bold text-[#4A4E31]">{categories.length} items</span>
        </div>
      </div>

      {/* Category Legend list */}
      <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-[#E5E2D9]">
        {categories.slice(0, 6).map((c, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
              <span className="truncate text-[#7F7C73] font-medium">{c.category}</span>
            </div>
            <span className="font-bold text-[#4A4E31] ml-1">{c.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
