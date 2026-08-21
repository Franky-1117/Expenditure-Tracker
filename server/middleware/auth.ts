import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'smart-expense-tracker-secret-key-2026';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Invalid authorization token format.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name: string };
    
    // Check if user exists (or if it's the demo user)
    const user = db.findUserById(decoded.id);
    if (!user && decoded.id !== 'user_demo_2026') {
      return res.status(401).json({ error: 'User session expired or user no longer exists.' });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name || user?.name || 'User',
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export function generateToken(user: { id: string; email: string; name: string }): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}
