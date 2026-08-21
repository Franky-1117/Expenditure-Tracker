import React, { useState } from 'react';
import { TrendingUp, User, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface RegisterPageProps {
  onSwitchToLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('25000');
  const [seedSampleData, setSeedSampleData] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setIsLoading(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        monthlyBudget: parseFloat(monthlyBudget) || 25000,
        currency: '₹',
        seedSampleData,
      });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Registration failed. Please try another email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-center items-center px-4 py-12 text-[#2D2D2D]">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#DDE5B6] text-[#4A4E31] border border-[#CCD5AE] shadow-sm mb-3">
            <TrendingUp className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#4A4E31] tracking-tight">Create Your Account</h1>
          <p className="text-xs sm:text-sm text-[#7F7C73] mt-1">
            Start managing income, expenses &amp; monthly budgets with Smart Expense Tracker
          </p>
        </div>

        {/* Register Card */}
        <div className="bg-white border border-[#E5E2D9] rounded-3xl p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-[#FAEDCD] border border-[#E5E2D9] text-[#8B4513] text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Mayank Raj"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-10 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F7C73] hover:text-[#2D2D2D] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Initial Monthly Budget Target (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#7F7C73]">₹</span>
                <input
                  type="number"
                  placeholder="25000"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-8 pr-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-semibold"
                />
              </div>
            </div>

            <div className="p-3 bg-[#F2F0E9] rounded-xl border border-[#E5E2D9] flex items-start gap-2.5">
              <input
                type="checkbox"
                id="seed_data_cb"
                checked={seedSampleData}
                onChange={(e) => setSeedSampleData(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#6B705C] focus:ring-[#6B705C] border-[#E5E2D9]"
              />
              <label htmlFor="seed_data_cb" className="text-xs text-[#2D2D2D] select-none cursor-pointer">
                <span className="font-semibold text-[#4A4E31]">Include Starter Sample Data</span>
                <p className="text-[11px] text-[#7F7C73] mt-0.5">
                  Preloads an initial salary, grocery expense, budget limits &amp; savings goal for easy testing.
                </p>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#4A4E31] hover:bg-[#3E4229] text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer mt-2"
            >
              {isLoading ? 'Creating Account...' : 'Register Account'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E5E2D9] text-center">
            <p className="text-xs text-[#7F7C73]">
              Already have an account?{' '}
              <button
                onClick={onSwitchToLogin}
                className="text-[#6B705C] font-bold hover:underline cursor-pointer"
              >
                Sign In Here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
