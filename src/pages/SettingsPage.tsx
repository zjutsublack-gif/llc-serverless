import React, { useState } from 'react';
import { KeyRound, Lock, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES } from '../data/constants';
import { getInitials } from '../lib/utils';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    updateProfileSettings,
    changePassword,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'profile' | 'security'>('profile');

  // Profile state
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [country, setCountry] = useState(currentUser?.country || 'United States');

  // Security state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileSettings({ fullName: fullName.trim(), phone: phone.trim(), country });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      pushToast('Password too short', 'Use at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      pushToast('Passwords do not match', 'Confirm the exact same password.', 'error');
      return;
    }
    try {
      await changePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      pushToast('Update failed', err instanceof Error ? err.message : 'Please try again.', 'error');
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Segmented Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-white shadow-[0_1px_3px_rgba(17,16,21,0.04)] rounded-xl">
        {[
          { id: 'profile' as const, label: 'Profile', icon: User },
          { id: 'security' as const, label: 'Security', icon: Lock },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                active ? 'bg-[#121117] text-white' : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="surface-card p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-semibold ${
                currentUser?.role === 'admin' ? 'bg-[#5B21B6]' : 'bg-[#0EA5E9]'
              }`}
            >
              {getInitials(fullName || currentUser?.fullName || 'F')}
            </div>
            <div>
              <h2 className="text-[18px] font-semibold text-[#121117]">{currentUser?.fullName}</h2>
              <p className="text-[13px] text-neutral-500">
                {currentUser?.email} · {currentUser?.role === 'admin' ? 'Administrator' : 'Founder'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Phone number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 307 555 0144"
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Country of residence
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Referral code
              </label>
              <input
                type="text"
                readOnly
                value={currentUser?.referralCode || 'FOUND20'}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F2F2F6] font-mono text-sm text-neutral-600"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-[#F0F0F5]">
            <button
              type="submit"
              className="h-10 px-6 rounded-xl bg-[#121117] hover:bg-[#23212E] text-white text-sm font-semibold cursor-pointer"
            >
              Save changes
            </button>
          </div>
        </form>
      )}

      {/* SECURITY TAB */}
      {tab === 'security' && (
        <div className="space-y-5">
          <form
            onSubmit={handleChangePassword}
            className="surface-card p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4.5 h-4.5 text-[#5B21B6]" />
              <h2 className="text-[17px] font-semibold text-[#121117]">Change Password</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  New password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Confirm new password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#121117] text-white text-sm font-semibold hover:bg-[#23212E] cursor-pointer"
            >
              Update password
            </button>
          </form>

          <div className="surface-card p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[15.5px] font-semibold text-[#121117]">Two-Factor Authentication (2FA)</h3>
              <p className="text-[13px] text-neutral-500 mt-0.5">
                Protect sign-ins and sensitive EIN / vault exports with an authenticator code.
              </p>
            </div>
            <button
              onClick={() =>
                updateProfileSettings({ twoFactorEnabled: !currentUser?.twoFactorEnabled })
              }
              className={`h-9 px-4 rounded-xl text-[12.5px] font-semibold cursor-pointer ${
                currentUser?.twoFactorEnabled
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#F3F3F7] text-neutral-600'
              }`}
            >
              {currentUser?.twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
