import { Router, Response } from 'express';
import { db } from '../db.ts';
import { authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();
router.use(authMiddleware);

// GET all goals for user
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const goals = db.getGoals(userId);
    return res.json(goals);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch goals' });
  }
});

// POST new goal
router.post('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { title, targetAmount, currentAmount, targetDate, category, color } = req.body;

    if (!title || !targetAmount || !targetDate) {
      return res.status(400).json({ error: 'Title, target amount, and target date are required.' });
    }

    const goal = db.createGoal({
      userId,
      title: String(title).trim(),
      targetAmount: parseFloat(targetAmount) || 0,
      currentAmount: parseFloat(currentAmount) || 0,
      targetDate: String(targetDate).trim(),
      category: category || 'Savings',
      color: color || '#10B981',
    });

    return res.status(201).json({ message: 'Goal created successfully', goal });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create goal' });
  }
});

// PUT update goal / add funds to goal
router.put('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { title, targetAmount, currentAmount, targetDate, category, color } = req.body;

    const updates: any = {};
    if (title) updates.title = String(title).trim();
    if (targetAmount !== undefined) updates.targetAmount = parseFloat(targetAmount);
    if (currentAmount !== undefined) updates.currentAmount = parseFloat(currentAmount);
    if (targetDate) updates.targetDate = String(targetDate).trim();
    if (category) updates.category = category;
    if (color) updates.color = color;

    const updated = db.updateGoal(id, userId, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    return res.json({ message: 'Goal updated successfully', goal: updated });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update goal' });
  }
});

// DELETE goal
router.delete('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const success = db.deleteGoal(id, userId);
    if (!success) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    return res.json({ message: 'Goal deleted successfully', id });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete goal' });
  }
});

export default router;
