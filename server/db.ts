import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface DBUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  monthlyBudget: number;
  currency: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DBTransaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  paymentMethod: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface DBBudget {
  id: string;
  userId: string;
  category: string; // 'Overall' or specific like 'Food', 'Transport'
  amount: number;
  month: number; // 1-12
  year: number;
  createdAt: string;
  updatedAt?: string;
}

export interface DBGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  color: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DBCategory {
  id: string;
  userId: string; // 'system' or user ID
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
  isCustom: boolean;
}

interface DatabaseSchema {
  users: DBUser[];
  transactions: DBTransaction[];
  budgets: DBBudget[];
  goals: DBGoal[];
  categories: DBCategory[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create .data directory', err);
  }
}

// Default initial state with rich sample data for August 2026
function getDefaultDatabase(): DatabaseSchema {
  const demoUserId = 'user_demo_2026';
  // Default password hash for 'password123' using bcrypt-compatible SHA256/salt or bcrypt
  // We'll also support bcrypt in auth.ts
  const defaultCategories: DBCategory[] = [
    { id: 'cat_food', userId: 'system', name: 'Food & Dining', type: 'expense', color: '#F97316', icon: 'Utensils', isCustom: false },
    { id: 'cat_transport', userId: 'system', name: 'Transport', type: 'expense', color: '#06B6D4', icon: 'Car', isCustom: false },
    { id: 'cat_rent', userId: 'system', name: 'Rent & Housing', type: 'expense', color: '#8B5CF6', icon: 'Home', isCustom: false },
    { id: 'cat_shopping', userId: 'system', name: 'Shopping', type: 'expense', color: '#EC4899', icon: 'ShoppingBag', isCustom: false },
    { id: 'cat_bills', userId: 'system', name: 'Bills & Utilities', type: 'expense', color: '#EAB308', icon: 'Zap', isCustom: false },
    { id: 'cat_education', userId: 'system', name: 'Education', type: 'expense', color: '#3B82F6', icon: 'BookOpen', isCustom: false },
    { id: 'cat_entertainment', userId: 'system', name: 'Entertainment', type: 'expense', color: '#A855F7', icon: 'Film', isCustom: false },
    { id: 'cat_health', userId: 'system', name: 'Health & Medical', type: 'expense', color: '#EF4444', icon: 'HeartPulse', isCustom: false },
    { id: 'cat_subscriptions', userId: 'system', name: 'Subscriptions', type: 'expense', color: '#10B981', icon: 'CreditCard', isCustom: false },
    { id: 'cat_other_exp', userId: 'system', name: 'Other', type: 'expense', color: '#64748B', icon: 'HelpCircle', isCustom: false },
    // Income Categories
    { id: 'cat_salary', userId: 'system', name: 'Salary', type: 'income', color: '#10B981', icon: 'Briefcase', isCustom: false },
    { id: 'cat_freelance', userId: 'system', name: 'Freelance', type: 'income', color: '#14B8A6', icon: 'Laptop', isCustom: false },
    { id: 'cat_investment', userId: 'system', name: 'Investments', type: 'income', color: '#6366F1', icon: 'TrendingUp', isCustom: false },
    { id: 'cat_other_inc', userId: 'system', name: 'Other Income', type: 'income', color: '#84CC16', icon: 'DollarSign', isCustom: false },
  ];

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12

  // Sample transactions for current month (August 2026)
  const sampleTransactions: DBTransaction[] = [
    {
      id: 'tx_1',
      userId: demoUserId,
      type: 'income',
      amount: 45000,
      category: 'Salary',
      description: 'August Monthly Salary (Tech Corp)',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`,
      paymentMethod: 'Net Banking',
      isRecurring: true,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-01T09:00:00Z`).toISOString(),
    },
    {
      id: 'tx_2',
      userId: demoUserId,
      type: 'income',
      amount: 8500,
      category: 'Freelance',
      description: 'UI Design Project for Client',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-08`,
      paymentMethod: 'UPI',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-08T14:30:00Z`).toISOString(),
    },
    {
      id: 'tx_3',
      userId: demoUserId,
      type: 'expense',
      amount: 14000,
      category: 'Rent & Housing',
      description: 'Apartment Monthly Rent',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-02`,
      paymentMethod: 'Net Banking',
      isRecurring: true,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-02T10:15:00Z`).toISOString(),
    },
    {
      id: 'tx_4',
      userId: demoUserId,
      type: 'expense',
      amount: 4600,
      category: 'Food & Dining',
      description: 'Monthly Grocery & Vegetables',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-04`,
      paymentMethod: 'UPI',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-04T18:20:00Z`).toISOString(),
    },
    {
      id: 'tx_5',
      userId: demoUserId,
      type: 'expense',
      amount: 2200,
      category: 'Bills & Utilities',
      description: 'Electricity & High-speed Internet Bill',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-06`,
      paymentMethod: 'UPI',
      isRecurring: true,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-06T11:00:00Z`).toISOString(),
    },
    {
      id: 'tx_6',
      userId: demoUserId,
      type: 'expense',
      amount: 1950,
      category: 'Transport',
      description: 'Metro Card Recharge & Cab Rides',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-10`,
      paymentMethod: 'UPI',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-10T08:45:00Z`).toISOString(),
    },
    {
      id: 'tx_7',
      userId: demoUserId,
      type: 'expense',
      amount: 3800,
      category: 'Shopping',
      description: 'Weekend Clothing & Footwear Sale',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-14`,
      paymentMethod: 'Card',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-14T16:30:00Z`).toISOString(),
    },
    {
      id: 'tx_8',
      userId: demoUserId,
      type: 'expense',
      amount: 1850,
      category: 'Food & Dining',
      description: 'Dinner with Colleagues at Bistro',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-17`,
      paymentMethod: 'UPI',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-17T21:15:00Z`).toISOString(),
    },
    {
      id: 'tx_9',
      userId: demoUserId,
      type: 'expense',
      amount: 999,
      category: 'Subscriptions',
      description: 'Netflix & Spotify Premium Annual/Monthly',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-19`,
      paymentMethod: 'Card',
      isRecurring: true,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-19T12:00:00Z`).toISOString(),
    },
    {
      id: 'tx_10',
      userId: demoUserId,
      type: 'expense',
      amount: 1500,
      category: 'Health & Medical',
      description: 'Routine Health Checkup & Vitamins',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-20`,
      paymentMethod: 'UPI',
      isRecurring: false,
      createdAt: new Date(`${currentYear}-${String(currentMonth).padStart(2, '0')}-20T10:30:00Z`).toISOString(),
    },
  ];

  // Sample Budgets for August 2026
  const sampleBudgets: DBBudget[] = [
    {
      id: 'b_overall',
      userId: demoUserId,
      category: 'Overall',
      amount: 35000,
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'b_food',
      userId: demoUserId,
      category: 'Food & Dining',
      amount: 7000, // Spent: 6450 (92% - strong warning)
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'b_shopping',
      userId: demoUserId,
      category: 'Shopping',
      amount: 5000, // Spent: 3800 (76% - warning)
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'b_transport',
      userId: demoUserId,
      category: 'Transport',
      amount: 3500, // Spent: 1950 (55% - normal)
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'b_rent',
      userId: demoUserId,
      category: 'Rent & Housing',
      amount: 14000, // Spent: 14000 (100% - exceeded/full)
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'b_entertainment',
      userId: demoUserId,
      category: 'Entertainment',
      amount: 2500,
      month: currentMonth,
      year: currentYear,
      createdAt: new Date().toISOString(),
    },
  ];

  // Sample Financial Goals
  const sampleGoals: DBGoal[] = [
    {
      id: 'g_1',
      userId: demoUserId,
      title: 'Emergency Rainy Day Fund',
      targetAmount: 100000,
      currentAmount: 65000,
      targetDate: `${currentYear}-12-31`,
      category: 'Savings',
      color: '#10B981',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'g_2',
      userId: demoUserId,
      title: 'MacBook Pro Upgrade',
      targetAmount: 150000,
      currentAmount: 90000,
      targetDate: `${currentYear + 1}-03-31`,
      category: 'Gadgets',
      color: '#3B82F6',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'g_3',
      userId: demoUserId,
      title: 'Goa Vacation Trip',
      targetAmount: 30000,
      currentAmount: 22500,
      targetDate: `${currentYear}-11-15`,
      category: 'Travel',
      color: '#F59E0B',
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    users: [],
    transactions: sampleTransactions,
    budgets: sampleBudgets,
    goals: sampleGoals,
    categories: defaultCategories,
  };
}

class DatabaseService {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.error('Error reading db.json, initializing default state:', e);
    }
    const defaultData = getDefaultDatabase();
    this.saveData(defaultData);
    return defaultData;
  }

  private saveData(dataToSave?: DatabaseSchema) {
    try {
      const data = dataToSave || this.data;
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving db.json:', e);
    }
  }

  // --- User Operations ---
  getUsers(): DBUser[] {
    return this.data.users;
  }

  findUserByEmail(email: string): DBUser | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id: string): DBUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  createUser(userData: Omit<DBUser, 'id' | 'createdAt'>): DBUser {
    const newUser: DBUser = {
      ...userData,
      id: 'usr_' + crypto.randomBytes(8).toString('hex'),
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.saveData();
    return newUser;
  }

  updateUser(id: string, updates: Partial<DBUser>): DBUser | null {
    const index = this.data.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    this.data.users[index] = {
      ...this.data.users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveData();
    return this.data.users[index];
  }

  // --- Transaction Operations ---
  getTransactions(userId: string): DBTransaction[] {
    return this.data.transactions.filter((t) => t.userId === userId);
  }

  getTransactionById(id: string, userId: string): DBTransaction | undefined {
    return this.data.transactions.find((t) => t.id === id && t.userId === userId);
  }

  createTransaction(txData: Omit<DBTransaction, 'id' | 'createdAt'>): DBTransaction {
    const newTx: DBTransaction = {
      ...txData,
      id: 'tx_' + crypto.randomBytes(8).toString('hex'),
      createdAt: new Date().toISOString(),
    };
    this.data.transactions.unshift(newTx); // Newest first
    this.saveData();
    return newTx;
  }

  updateTransaction(id: string, userId: string, updates: Partial<DBTransaction>): DBTransaction | null {
    const index = this.data.transactions.findIndex((t) => t.id === id && t.userId === userId);
    if (index === -1) return null;
    this.data.transactions[index] = {
      ...this.data.transactions[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveData();
    return this.data.transactions[index];
  }

  deleteTransaction(id: string, userId: string): boolean {
    const initialLen = this.data.transactions.length;
    this.data.transactions = this.data.transactions.filter((t) => !(t.id === id && t.userId === userId));
    const deleted = this.data.transactions.length < initialLen;
    if (deleted) this.saveData();
    return deleted;
  }

  // --- Budget Operations ---
  getBudgets(userId: string, month?: number, year?: number): DBBudget[] {
    return this.data.budgets.filter((b) => {
      if (b.userId !== userId) return false;
      if (month && b.month !== month) return false;
      if (year && b.year !== year) return false;
      return true;
    });
  }

  getBudgetById(id: string, userId: string): DBBudget | undefined {
    return this.data.budgets.find((b) => b.id === id && b.userId === userId);
  }

  createOrUpdateBudget(budgetData: Omit<DBBudget, 'id' | 'createdAt'>): DBBudget {
    const existingIndex = this.data.budgets.findIndex(
      (b) =>
        b.userId === budgetData.userId &&
        b.category.toLowerCase() === budgetData.category.toLowerCase() &&
        b.month === budgetData.month &&
        b.year === budgetData.year
    );

    if (existingIndex !== -1) {
      this.data.budgets[existingIndex] = {
        ...this.data.budgets[existingIndex],
        amount: budgetData.amount,
        updatedAt: new Date().toISOString(),
      };
      this.saveData();
      return this.data.budgets[existingIndex];
    }

    const newBudget: DBBudget = {
      ...budgetData,
      id: 'bdg_' + crypto.randomBytes(8).toString('hex'),
      createdAt: new Date().toISOString(),
    };
    this.data.budgets.push(newBudget);
    this.saveData();
    return newBudget;
  }

  updateBudget(id: string, userId: string, updates: Partial<DBBudget>): DBBudget | null {
    const index = this.data.budgets.findIndex((b) => b.id === id && b.userId === userId);
    if (index === -1) return null;
    this.data.budgets[index] = {
      ...this.data.budgets[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveData();
    return this.data.budgets[index];
  }

  deleteBudget(id: string, userId: string): boolean {
    const initialLen = this.data.budgets.length;
    this.data.budgets = this.data.budgets.filter((b) => !(b.id === id && b.userId === userId));
    const deleted = this.data.budgets.length < initialLen;
    if (deleted) this.saveData();
    return deleted;
  }

  // --- Goal Operations ---
  getGoals(userId: string): DBGoal[] {
    return this.data.goals.filter((g) => g.userId === userId);
  }

  createGoal(goalData: Omit<DBGoal, 'id' | 'createdAt'>): DBGoal {
    const newGoal: DBGoal = {
      ...goalData,
      id: 'gol_' + crypto.randomBytes(8).toString('hex'),
      createdAt: new Date().toISOString(),
    };
    this.data.goals.push(newGoal);
    this.saveData();
    return newGoal;
  }

  updateGoal(id: string, userId: string, updates: Partial<DBGoal>): DBGoal | null {
    const index = this.data.goals.findIndex((g) => g.id === id && g.userId === userId);
    if (index === -1) return null;
    this.data.goals[index] = {
      ...this.data.goals[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveData();
    return this.data.goals[index];
  }

  deleteGoal(id: string, userId: string): boolean {
    const initialLen = this.data.goals.length;
    this.data.goals = this.data.goals.filter((g) => !(g.id === id && g.userId === userId));
    const deleted = this.data.goals.length < initialLen;
    if (deleted) this.saveData();
    return deleted;
  }

  // --- Category Operations ---
  getCategories(userId: string): DBCategory[] {
    return this.data.categories.filter((c) => c.userId === 'system' || c.userId === userId);
  }

  createCategory(categoryData: Omit<DBCategory, 'id'>): DBCategory {
    const newCat: DBCategory = {
      ...categoryData,
      id: 'cat_' + crypto.randomBytes(8).toString('hex'),
    };
    this.data.categories.push(newCat);
    this.saveData();
    return newCat;
  }

  // Helper to clone demo seed transactions to a newly registered user if requested
  seedUserData(userId: string) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    // Add initial salary & budgets for easy test-drive
    this.createTransaction({
      userId,
      type: 'income',
      amount: 40000,
      category: 'Salary',
      description: 'First Monthly Salary Deposit',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`,
      paymentMethod: 'Net Banking',
      isRecurring: true,
    });

    this.createTransaction({
      userId,
      type: 'expense',
      amount: 3500,
      category: 'Food & Dining',
      description: 'Grocery & Market Shopping',
      date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-05`,
      paymentMethod: 'UPI',
      isRecurring: false,
    });

    this.createOrUpdateBudget({
      userId,
      category: 'Overall',
      amount: 25000,
      month: currentMonth,
      year: currentYear,
    });

    this.createOrUpdateBudget({
      userId,
      category: 'Food & Dining',
      amount: 5000,
      month: currentMonth,
      year: currentYear,
    });

    this.createGoal({
      userId,
      title: 'Emergency Savings Fund',
      targetAmount: 50000,
      currentAmount: 15000,
      targetDate: `${currentYear}-12-31`,
      category: 'Savings',
      color: '#10B981',
    });
  }
}

export const db = new DatabaseService();
