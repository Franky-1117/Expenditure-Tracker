import { Router, Response } from 'express';
import { db, DBTransaction } from '../db.ts';
import { authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();

// All transaction routes are protected
router.use(authMiddleware);

// GET all transactions with search, filters, pagination
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    let transactions = db.getTransactions(userId);

    const {
      search,
      category,
      type,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'desc',
      limit,
      page = '1',
    } = req.query;

    // Filter by type (income / expense)
    if (type && (type === 'income' || type === 'expense')) {
      transactions = transactions.filter((t) => t.type === type);
    }

    // Filter by category
    if (category && category !== 'all') {
      transactions = transactions.filter(
        (t) => t.category.toLowerCase() === String(category).toLowerCase()
      );
    }

    // Filter by search query (description or category)
    if (search && String(search).trim() !== '') {
      const q = String(search).toLowerCase().trim();
      transactions = transactions.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.paymentMethod && t.paymentMethod.toLowerCase().includes(q))
      );
    }

    // Filter by date range
    if (startDate) {
      transactions = transactions.filter((t) => t.date >= String(startDate));
    }
    if (endDate) {
      transactions = transactions.filter((t) => t.date <= String(endDate));
    }

    // Sorting
    transactions.sort((a, b) => {
      if (sortBy === 'amount') {
        return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount;
      }
      // default: sort by date (descending) then createdAt
      const dateCompare =
        sortOrder === 'asc'
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const totalCount = transactions.length;

    // Optional pagination
    if (limit) {
      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const limitNum = Math.max(1, parseInt(String(limit), 10) || 10);
      const startIndex = (pageNum - 1) * limitNum;
      transactions = transactions.slice(startIndex, startIndex + limitNum);
    }

    return res.json({
      total: totalCount,
      transactions,
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// GET single transaction
router.get('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const tx = db.getTransactionById(id, userId);

    if (!tx) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    return res.json(tx);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch transaction' });
  }
});

// POST new transaction
router.post('/', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { type, amount, category, description, date, paymentMethod, isRecurring } = req.body;

    if (!type || !amount || !category || !description || !date) {
      return res.status(400).json({
        error: 'Missing required fields: type, amount, category, description, and date are required.',
      });
    }

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ error: 'Type must be either "income" or "expense".' });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number.' });
    }

    const newTx = db.createTransaction({
      userId,
      type,
      amount: numAmount,
      category: String(category).trim(),
      description: String(description).trim(),
      date: String(date).trim(),
      paymentMethod: paymentMethod || 'UPI',
      isRecurring: Boolean(isRecurring),
    });

    return res.status(201).json({
      message: 'Transaction recorded successfully',
      transaction: newTx,
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// PUT update transaction
router.put('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { type, amount, category, description, date, paymentMethod, isRecurring } = req.body;

    const existing = db.getTransactionById(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const updates: Partial<DBTransaction> = {};
    if (type) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({ error: 'Type must be either "income" or "expense".' });
      }
      updates.type = type;
    }

    if (amount !== undefined) {
      const numAmount = parseFloat(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ error: 'Amount must be a positive number.' });
      }
      updates.amount = numAmount;
    }

    if (category) updates.category = String(category).trim();
    if (description) updates.description = String(description).trim();
    if (date) updates.date = String(date).trim();
    if (paymentMethod) updates.paymentMethod = paymentMethod;
    if (isRecurring !== undefined) updates.isRecurring = Boolean(isRecurring);

    const updatedTx = db.updateTransaction(id, userId, updates);

    return res.json({
      message: 'Transaction updated successfully',
      transaction: updatedTx,
    });
  } catch (error) {
    console.error('Error updating transaction:', error);
    return res.status(500).json({ error: 'Failed to update transaction' });
  }
});

// DELETE transaction
router.delete('/:id', (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const existing = db.getTransactionById(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const success = db.deleteTransaction(id, userId);
    if (!success) {
      return res.status(500).json({ error: 'Failed to delete transaction' });
    }

    return res.json({ message: 'Transaction deleted successfully', id });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

export default router;
