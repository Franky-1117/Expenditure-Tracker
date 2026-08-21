import { Router, Response } from 'express';
import { db } from '../db.ts';
import { authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();
router.use(authMiddleware);

// GET budgets with dynamic spent and alert calculations for requested or current month/year
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const month = req.query.month ? parseInt(String(req.query.month), 10) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(String(req.query.year), 10) : now.getFullYear();

    const budgets = db.getBudgets(userId, month, year);
    const transactions = db.getTransactions(userId);

    // Filter transactions for this month/year
    const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
    const monthlyExpenses = transactions.filter(
      (t) => t.type === 'expense' && t.date.startsWith(monthPrefix)
    );

    const totalMonthlyExpense = monthlyExpenses.reduce((sum, t) => sum + t.amount, 0);

    // Calculate spent per category
    const categorySpentMap: Record<string, number> = {};
    monthlyExpenses.forEach((t) => {
      const cat = t.category;
      categorySpentMap[cat] = (categorySpentMap[cat] || 0) + t.amount;
    });

    const enrichedBudgets = budgets.map((b) => {
      let spent = 0;
      if (b.category.toLowerCase() === 'overall') {
        spent = totalMonthlyExpense;
      } else {
        // Match exact or case-insensitive category name
        spent = Object.keys(categorySpentMap).reduce((acc, catName) => {
          if (catName.toLowerCase() === b.category.toLowerCase()) {
            return acc + categorySpentMap[catName];
          }
          return acc;
        }, 0);
      }

      const remaining = Math.max(0, b.amount - spent);
      const percentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;

      let status: 'normal' | 'warning_70' | 'danger_90' | 'exceeded_100' = 'normal';
      if (percentage >= 100) {
        status = 'exceeded_100';
      } else if (percentage >= 90) {
        status = 'danger_90';
      } else if (percentage >= 70) {
        status = 'warning_70';
      }

      return {
        ...b,
        spent,
        remaining,
        percentage,
        status,
      };
    });

    return res.json({
      month,
      year,
      totalSpent: totalMonthlyExpense,
      budgets: enrichedBudgets,
    });
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

// POST create or update a budget
router.post('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { category, amount, month, year } = req.body;

    if (!category || amount === undefined) {
      return res.status(400).json({ error: 'Category and amount are required.' });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Budget amount must be a positive number.' });
    }

    const now = new Date();
    const targetMonth = month ? parseInt(String(month), 10) : now.getMonth() + 1;
    const targetYear = year ? parseInt(String(year), 10) : now.getFullYear();

    const budget = db.createOrUpdateBudget({
      userId,
      category: String(category).trim(),
      amount: numAmount,
      month: targetMonth,
      year: targetYear,
    });

    return res.status(201).json({
      message: 'Budget saved successfully',
      budget,
    });
  } catch (error) {
    console.error('Error creating budget:', error);
    return res.status(500).json({ error: 'Failed to save budget' });
  }
});

// PUT update budget by ID
router.put('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { amount, category } = req.body;

    const existing = db.getBudgetById(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    const updates: any = {};
    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ error: 'Budget amount must be a positive number.' });
      }
      updates.amount = numAmount;
    }
    if (category) updates.category = String(category).trim();

    const updated = db.updateBudget(id, userId, updates);
    return res.json({ message: 'Budget updated successfully', budget: updated });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update budget' });
  }
});

// DELETE budget by ID
router.delete('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const existing = db.getBudgetById(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Budget not found' });
    }

    const success = db.deleteBudget(id, userId);
    if (!success) {
      return res.status(500).json({ error: 'Failed to delete budget' });
    }

    return res.json({ message: 'Budget deleted successfully', id });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete budget' });
  }
});

export default router;
