import React, { useState } from 'react';
import { User, Mail, Lock, WalletCards, LogOut, CheckCircle2, Shield, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export const ProfilePage: React.FC = () => {
  const { user, updateUser, logout, formatCurrency } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [monthlyBudget, setMonthlyBudget] = useState(user?.monthlyBudget?.toString() || '25000');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (newPassword && newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    try {
      setIsSaving(true);
      await updateUser({
        name: name.trim(),
        monthlyBudget: parseFloat(monthlyBudget) || 25000,
        password: newPassword || undefined,
      });

      setSuccessMessage('Profile and preferences updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.error || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-[#E5E2D9] shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#DDE5B6] text-[#4A4E31] font-bold flex items-center justify-center text-xl border border-[#CCD5AE]">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#4A4E31]">{user?.name}</h2>
            <p className="text-xs text-[#7F7C73]">{user?.email}</p>
            <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F2F0E9] text-[#6B705C]">
              Active Member • Smart Expense Tracker
            </span>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E2D9] shadow-sm">
        <h3 className="font-bold text-base text-[#4A4E31] mb-4">
          Account &amp; Budget Preferences
        </h3>

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#DDE5B6]/50 border border-[#CCD5AE] text-[#4A4E31] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#FAEDCD] border border-[#E5E2D9] text-[#8B4513] text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full bg-[#F2F0E9] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#7F7C73] cursor-not-allowed font-medium"
              />
            </div>
            <p className="text-[11px] text-[#7F7C73] mt-1">Email is tied to your account and cannot be modified.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4A4E31] mb-1">
              Default Monthly Budget Limit (₹)
            </label>
            <div className="relative">
              <WalletCards className="w-4 h-4 text-[#7F7C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-medium"
              />
            </div>
            <p className="text-[11px] text-[#7F7C73] mt-1">Used to initialize overall monthly budget envelopes.</p>
          </div>

          {/* Change Password */}
          <div className="pt-4 border-t border-[#E5E2D9]">
            <h4 className="font-bold text-xs text-[#4A4E31] mb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#6B705C]" />
              Change Password (Optional)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#4A4E31] mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#7F7C73] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="Leave blank to keep current"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-8 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A4E31] mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#7F7C73] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#FBFBFA] border border-[#E5E2D9] rounded-xl pl-8 pr-3 py-2 text-xs text-[#2D2D2D] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-[#E5E2D9]">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#8B4513] hover:bg-[#FAEDCD] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#6B705C] hover:bg-[#5A5E4D] text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving Changes...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
