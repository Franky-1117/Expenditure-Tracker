import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.ts';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth.ts';

const router = Router();

// Ensure demo user exists in DB on server start
function ensureDemoUser() {
  const demoEmail = 'demo@example.com';
  let demoUser = db.findUserByEmail(demoEmail);
  if (!demoUser) {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('password123', salt);
    demoUser = {
      id: 'user_demo_2026',
      name: 'Mayank Raj',
      email: demoEmail,
      passwordHash,
      monthlyBudget: 35000,
      currency: '₹',
      createdAt: new Date('2026-08-01T00:00:00Z').toISOString(),
    };
    db.createUser(demoUser);
  }
}
ensureDemoUser();

// Register new user
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, monthlyBudget, currency, seedSampleData } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = db.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      monthlyBudget: Number(monthlyBudget) || 25000,
      currency: currency || '₹',
    });

    if (seedSampleData) {
      db.seedUserData(newUser.id);
    }

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
    });

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        monthlyBudget: newUser.monthlyBudget,
        currency: newUser.currency,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// Login user
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
        currency: user.currency,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// 1-Click Demo Login
router.post('/demo', async (req: Request, res: Response) => {
  try {
    ensureDemoUser();
    const demoUser = db.findUserById('user_demo_2026') || db.findUserByEmail('demo@example.com');
    if (!demoUser) {
      return res.status(500).json({ error: 'Demo user unavailable.' });
    }

    const token = generateToken({
      id: demoUser.id,
      email: demoUser.email,
      name: demoUser.name,
    });

    return res.json({
      message: 'Logged in as Demo User',
      token,
      user: {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        monthlyBudget: demoUser.monthlyBudget || 35000,
        currency: demoUser.currency || '₹',
        createdAt: demoUser.createdAt,
      },
    });
  } catch (error) {
    console.error('Demo login error:', error);
    return res.status(500).json({ error: 'Demo login failed.' });
  }
});

// Get current user profile
router.get('/profile', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const user = db.findUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      monthlyBudget: user.monthlyBudget,
      currency: user.currency,
      createdAt: user.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Update profile
router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, monthlyBudget, currency, password } = req.body;

    const updates: any = {};
    if (name) updates.name = name.trim();
    if (monthlyBudget !== undefined) updates.monthlyBudget = Number(monthlyBudget);
    if (currency) updates.currency = currency;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
      }
      const salt = await bcrypt.genSalt(10);
      updates.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = db.updateUser(userId, updates);
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If monthlyBudget changed, also update/create overall budget for current month
    if (monthlyBudget !== undefined) {
      const now = new Date();
      db.createOrUpdateBudget({
        userId,
        category: 'Overall',
        amount: Number(monthlyBudget),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
    }

    return res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        monthlyBudget: updatedUser.monthlyBudget,
        currency: updatedUser.currency,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
