import { Router, Response } from 'express';
import { db } from '../db.ts';
import { authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();
router.use(authMiddleware);

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#F97316',
  'Food': '#F97316',
  'Transport': '#06B6D4',
  'Rent & Housing': '#8B5CF6',
  'Rent': '#8B5CF6',
  'Shopping': '#EC4899',
  'Bills & Utilities': '#EAB308',
  'Bills': '#EAB308',
  'Education': '#3B82F6',
  'Entertainment': '#A855F7',
  'Health & Medical': '#EF4444',
  'Health': '#EF4444',
  'Subscriptions': '#10B981',
  'Salary': '#10B981',
  'Freelance': '#14B8A6',
  'Investments': '#6366F1',
  'Other': '#64748B',
};

// GET /api/dashboard/summary
router.get('/summary', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const month = req.query.month ? parseInt(String(req.query.month), 10) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(String(req.query.year), 10) : now.getFullYear();

    const user = db.findUserById(userId);
    const transactions = db.getTransactions(userId);
    const budgets = db.getBudgets(userId, month, year);

    // Current month transactions
    const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
    const currentMonthTxs = transactions.filter((t) => t.date.startsWith(monthPrefix));

    // Lifetime or monthly totals
    const totalIncome = currentMonthTxs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = currentMonthTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalBalance = totalIncome - totalExpenses;

    // Monthly budget: check Overall budget first, otherwise user.monthlyBudget, otherwise sum of category budgets
    const overallBudgetObj = budgets.find((b) => b.category.toLowerCase() === 'overall');
    let monthlyBudget = overallBudgetObj ? overallBudgetObj.amount : (user?.monthlyBudget || 0);

    if (monthlyBudget === 0 && budgets.length > 0) {
      monthlyBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    }

    const remainingBudget = Math.max(0, monthlyBudget - totalExpenses);
    const budgetUsagePercentage = monthlyBudget > 0 ? Math.round((totalExpenses / monthlyBudget) * 100) : 0;

    // Average daily spend in current month
    // Determine days elapsed in month
    const isCurrentMonth = now.getMonth() + 1 === month && now.getFullYear() === year;
    const daysInMonth = new Date(year, month, 0).getDate();
    const daysCount = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;
    const avgDailySpend = Math.round(totalExpenses / daysCount);

    // Largest expense
    const expensesList = currentMonthTxs.filter((t) => t.type === 'expense');
    let largestExpense = null;
    if (expensesList.length > 0) {
      const sortedExpenses = [...expensesList].sort((a, b) => b.amount - a.amount);
      const top = sortedExpenses[0];
      largestExpense = {
        amount: top.amount,
        description: top.description,
        category: top.category,
        date: top.date,
      };
    }

    // Budget Alerts
    const alerts: Array<{
      category: string;
      budgetAmount: number;
      spentAmount: number;
      percentage: number;
      level: 'warning_70' | 'danger_90' | 'exceeded_100';
      message: string;
    }> = [];

    // Category spent map
    const catSpentMap: Record<string, number> = {};
    expensesList.forEach((t) => {
      catSpentMap[t.category] = (catSpentMap[t.category] || 0) + t.amount;
    });

    budgets.forEach((b) => {
      let spent = 0;
      if (b.category.toLowerCase() === 'overall') {
        spent = totalExpenses;
      } else {
        spent = Object.keys(catSpentMap).reduce((acc, cat) => {
          if (cat.toLowerCase() === b.category.toLowerCase()) return acc + catSpentMap[cat];
          return acc;
        }, 0);
      }

      if (b.amount > 0) {
        const pct = Math.round((spent / b.amount) * 100);
        if (pct >= 100) {
          alerts.push({
            category: b.category,
            budgetAmount: b.amount,
            spentAmount: spent,
            percentage: pct,
            level: 'exceeded_100',
            message: `⚠️ Budget exceeded! You have spent ₹${spent.toLocaleString('en-IN')} of your ₹${b.amount.toLocaleString('en-IN')} ${b.category} budget (${pct}%).`,
          });
        } else if (pct >= 90) {
          alerts.push({
            category: b.category,
            budgetAmount: b.amount,
            spentAmount: spent,
            percentage: pct,
            level: 'danger_90',
            message: `🚨 Critical Alert: You have used ${pct}% of your ${b.category} budget (₹${spent.toLocaleString('en-IN')} / ₹${b.amount.toLocaleString('en-IN')}).`,
          });
        } else if (pct >= 70) {
          alerts.push({
            category: b.category,
            budgetAmount: b.amount,
            spentAmount: spent,
            percentage: pct,
            level: 'warning_70',
            message: `⚠️ Warning: You have used ${pct}% of your ${b.category} budget.`,
          });
        }
      }
    });

    // Recent 5 transactions
    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);

    return res.json({
      totalBalance,
      totalIncome,
      totalExpenses,
      monthlyBudget,
      remainingBudget,
      budgetUsagePercentage,
      avgDailySpend,
      largestExpense,
      transactionCount: currentMonthTxs.length,
      month,
      year,
      alerts,
      recentTransactions,
    });
  } catch (error) {
    console.error('Error computing dashboard summary:', error);
    return res.status(500).json({ error: 'Failed to compute dashboard summary' });
  }
});

// GET /api/dashboard/monthly - 6-month historical trend
router.get('/monthly', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const transactions = db.getTransactions(userId);
    const now = new Date();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData: any[] = [];

    // Past 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mNum = d.getMonth() + 1;
      const yNum = d.getFullYear();
      const prefix = `${yNum}-${String(mNum).padStart(2, '0')}`;

      const mIncome = transactions
        .filter((t) => t.type === 'income' && t.date.startsWith(prefix))
        .reduce((sum, t) => sum + t.amount, 0);

      const mExpense = transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(prefix))
        .reduce((sum, t) => sum + t.amount, 0);

      monthlyData.push({
        monthName: `${monthNames[d.getMonth()]} ${yNum === now.getFullYear() ? '' : yNum}`.trim(),
        month: mNum,
        year: yNum,
        income: mIncome,
        expense: mExpense,
        savings: Math.max(0, mIncome - mExpense),
      });
    }

    return res.json(monthlyData);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch monthly trend' });
  }
});

// GET /api/dashboard/categories - Expense by category breakdown
router.get('/categories', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const month = req.query.month ? parseInt(String(req.query.month), 10) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(String(req.query.year), 10) : now.getFullYear();

    const transactions = db.getTransactions(userId);
    const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;

    const monthlyExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date.startsWith(monthPrefix)
    );

    const totalExpense = monthlyExpenses.reduce((sum, t) => sum + t.amount, 0);

    const catMap: Record<string, { amount: number; count: number }> = {};
    monthlyExpenses.forEach((t) => {
      if (!catMap[t.category]) {
        catMap[t.category] = { amount: 0, count: 0 };
      }
      catMap[t.category].amount += t.amount;
      catMap[t.category].count += 1;
    });

    const defaultPalette = ['#F97316', '#06B6D4', '#8B5CF6', '#EC4899', '#EAB308', '#3B82F6', '#10B981', '#EF4444', '#6366F1', '#64748B'];
    let colorIdx = 0;

    const breakdown = Object.keys(catMap).map((category) => {
      const info = catMap[category];
      const percentage = totalExpense > 0 ? Math.round((info.amount / totalExpense) * 100) : 0;
      const color = CATEGORY_COLORS[category] || defaultPalette[colorIdx++ % defaultPalette.length];

      return {
        category,
        amount: info.amount,
        count: info.count,
        percentage,
        color,
      };
    });

    // Sort descending by amount
    breakdown.sort((a, b) => b.amount - a.amount);

    return res.json({
      totalExpense,
      month,
      year,
      categories: breakdown,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch category breakdown' });
  }
});

// GET /api/dashboard/insights - Smart Spending Insights
router.get('/insights', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const transactions = db.getTransactions(userId);
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const currPrefix = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
    const prevDate = new Date(currentYear, currentMonth - 2, 1);
    const prevPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const currExpenses = transactions.filter((t) => t.type === 'expense' && t.date.startsWith(currPrefix));
    const prevExpenses = transactions.filter((t) => t.type === 'expense' && t.date.startsWith(prevPrefix));

    const currIncome = transactions.filter((t) => t.type === 'income' && t.date.startsWith(currPrefix)).reduce((s, t) => s + t.amount, 0);
    const currTotalExp = currExpenses.reduce((s, t) => s + t.amount, 0);
    const prevTotalExp = prevExpenses.reduce((s, t) => s + t.amount, 0);

    const insights = [];

    // Food spending comparison
    const currFood = currExpenses.filter((t) => t.category.toLowerCase().includes('food')).reduce((s, t) => s + t.amount, 0);
    const prevFood = prevExpenses.filter((t) => t.category.toLowerCase().includes('food')).reduce((s, t) => s + t.amount, 0);

    if (prevFood > 0 && currFood > 0) {
      const diffPct = Math.round(((currFood - prevFood) / prevFood) * 100);
      if (diffPct > 0) {
        insights.push({
          id: 'ins_food_up',
          type: 'alert',
          title: 'Food & Dining Trend',
          message: `Your food expenses increased by ${diffPct}% compared with last month (₹${currFood.toLocaleString('en-IN')} vs ₹${prevFood.toLocaleString('en-IN')}).`,
          metric: `+${diffPct}%`,
        });
      } else {
        insights.push({
          id: 'ins_food_down',
          type: 'saving',
          title: 'Food Savings',
          message: `Great job! Your food expenses decreased by ${Math.abs(diffPct)}% compared to last month.`,
          metric: `${diffPct}%`,
        });
      }
    }

    // Savings rate insight
    if (currIncome > 0) {
      const savings = currIncome - currTotalExp;
      const savingsRate = Math.round((savings / currIncome) * 100);
      if (savingsRate > 0) {
        insights.push({
          id: 'ins_savings_rate',
          type: 'saving',
          title: 'Savings Efficiency',
          message: `You have successfully saved ${savingsRate}% of your total earnings (₹${savings.toLocaleString('en-IN')}) this month.`,
          metric: `${savingsRate}% saved`,
        });
      }
    }

    // Overall month comparison
    if (prevTotalExp > 0 && currTotalExp > 0) {
      const overallDiff = Math.round(((currTotalExp - prevTotalExp) / prevTotalExp) * 100);
      insights.push({
        id: 'ins_overall_trend',
        type: overallDiff > 0 ? 'increase' : 'decrease',
        title: 'Monthly Spending Velocity',
        message: overallDiff > 0
          ? `Overall spending is tracking ${overallDiff}% higher than last month.`
          : `Overall spending is ${Math.abs(overallDiff)}% lower compared to last month's pace.`,
        metric: overallDiff > 0 ? `+${overallDiff}%` : `${overallDiff}%`,
      });
    }

    // Tip insight
    insights.push({
      id: 'ins_tip_50_30_20',
      type: 'tip',
      title: '50/30/20 Rule Recommendation',
      message: 'Aim to allocate 50% of income to Needs (Rent, Bills), 30% to Wants (Shopping, Dining), and 20% directly to Savings & Debt repayment.',
      metric: '50/30/20',
    });

    return res.json(insights);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to generate insights' });
  }
});

export default router;
