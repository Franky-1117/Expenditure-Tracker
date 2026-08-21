import { Router, Response } from 'express';
import { db } from '../db.ts';
import { authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();
router.use(authMiddleware);

// GET categories
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const categories = db.getCategories(userId);
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST custom category
router.post('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, type, color, icon } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type (income/expense) are required' });
    }

    const newCat = db.createCategory({
      userId,
      name: String(name).trim(),
      type: type === 'income' ? 'income' : 'expense',
      color: color || '#6366F1',
      icon: icon || 'Tag',
      isCustom: true,
    });

    return res.status(201).json({ message: 'Category added', category: newCat });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to add category' });
  }
});

export default router;
