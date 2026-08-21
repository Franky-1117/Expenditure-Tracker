import React, { useState } from 'react';
import { TrendingUp, Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface LoginPageProps {
  onSwitchToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToRegister }) => {
  const { login, demoLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setIsLoading(true);
      await login(email, password);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    try {
      setIsDemoLoading(true);
      await demoLogin();
    } catch (err: any) {
      setError('Demo login failed. Please try again.');
    } finally {
      setIsDemoLoading(false);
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
          <h1 className="text-2xl sm:text-3xl font-bold text-[#4A4E31] tracking-tight">Smart Expense Tracker</h1>
          <p className="text-xs sm:text-sm text-[#7F7C73] mt-1.5">
            Personal Finance &amp; Budget Management System
          </p>
        </div>

        {/* 1-Click Demo Login Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-[#F2F0E9] border border-[#E5E2D9] text-[#2D2D2D] shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-[#DDE5B6] text-[#4A4E31] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-[#4A4E31]">Quick Test Drive Available</h4>
              <p className="text-[11px] text-[#7F7C73] mt-0.5 leading-relaxed">
                Explore with pre-seeded August 2026 data (Salary ₹45k, Rent, Budgets &amp; Alerts).
              </p>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isDemoLoading}
                className="mt-2.5 w-full bg-[#6B705C] hover:bg-[#5A5E4D] active:scale-[0.98] text-white font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                <span>{isDemoLoading ? 'Loading Demo...' : '⚡ 1-Click Demo Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-[#E5E2D9] rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#4A4E31] mb-5">Sign In to Your Account</h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-[#FAEDCD] border border-[#E5E2D9] text-[#8B4513] text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="rajmayank1117@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A4E31] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#4A4E31] hover:bg-[#3E4229] text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 cursor-pointer mt-2"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E5E2D9] text-center">
            <p className="text-xs text-[#7F7C73]">
              Don't have an account?{' '}
              <button
                onClick={onSwitchToRegister}
                className="text-[#6B705C] font-bold hover:underline cursor-pointer"
              >
                Register Here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
