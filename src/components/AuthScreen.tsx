import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';

interface AuthScreenProps {
  initialTab?: 'login' | 'signup';
  onBack?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ initialTab = 'login', onBack }) => {
  const {
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    sendResetEmail,
    deactivatedMessage,
    clearDeactivatedMessage,
  } = useApp();

  const [tab, setTab] = useState<'login' | 'signup' | 'reset'>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    clearDeactivatedMessage();
    setLoading(true);
    try {
      if (tab === 'login') {
        await loginWithEmail(email.trim(), password);
      } else if (tab === 'signup') {
        if (!fullName.trim()) {
          setError('Please enter your full legal name.');
          setLoading(false);
          return;
        }
        await signupWithEmail(fullName.trim(), email.trim(), password);
      } else {
        await sendResetEmail(email.trim());
        setInfo('If an account exists for that email, a reset link has been sent.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    clearDeactivatedMessage();
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F9] grid lg:grid-cols-12">
      {/* Left dark velvet showcase panel matching dashboard aesthetic */}
      <div className="hidden lg:flex lg:col-span-6 velvet-hero-card text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="flex items-center gap-2.5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2.5V21.5M3.77 7.25L20.23 16.75M20.23 7.25L3.77 16.75"
              stroke="white"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-xl font-semibold tracking-tight">Foundpier</span>
        </div>

        <div className="max-w-lg">
          <h2 className="text-[40px] font-semibold leading-[1.1] tracking-tight text-balance mb-5">
            Launch and manage your US company from anywhere.
          </h2>
          <p className="text-[15px] text-white/70 leading-relaxed mb-8">
            Form your Wyoming LLC or Delaware C-Corp, track state approval in real time, access your official EIN letter, and stay compliant with IRS deadlines in one workspace.
          </p>

          <div className="space-y-3 text-sm text-white/85">
            {[
              'Live state fee calculator across 5 US jurisdictions',
              'Dedicated Registered Agent & digital mailroom scans',
              'Official Documents Vault synced directly from our filing desk',
              'Instant 20% off service fee with code LAUNCH20',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/45">
          © 2026 Foundpier Inc. · Multi-tenant formation & compliance platform
        </p>
      </div>

      {/* Right auth card */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[440px]">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-[#121117]" aria-hidden="true">
              <path
                d="M12 2.5V21.5M3.77 7.25L20.23 16.75M20.23 7.25L3.77 16.75"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-lg font-semibold tracking-tight text-[#121117]">Foundpier</span>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#121117] cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to home
            </button>
          )}

          <div className="surface-card-soft p-7 sm:p-8 shadow-sm">
            <h1 className="text-2xl font-semibold tracking-tight text-[#121117]">
              {tab === 'login'
                ? 'Welcome back'
                : tab === 'signup'
                ? 'Create your account'
                : 'Reset password'}
            </h1>
            <p className="text-sm text-neutral-500 mt-1 mb-6">
              {tab === 'login'
                ? 'Sign in to access your US company dashboard.'
                : tab === 'signup'
                ? 'Start your LLC or C-Corp formation in minutes.'
                : 'We will email you a secure password reset link.'}
            </p>

            {/* Google Sign-In */}
            {tab !== 'reset' && isFirebaseConfigured && (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSignIn}
                  className="w-full h-11 rounded-xl bg-white shadow-[0_1px_2px_rgba(17,16,21,0.06)] hover:bg-[#FAFAFC] text-sm font-semibold text-[#121117] flex items-center justify-center gap-2.5 cursor-pointer transition-colors disabled:opacity-60"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </button>
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-[#F2F2F6]" />
                  <span className="text-xs text-neutral-400">or with email</span>
                  <div className="flex-1 h-px bg-[#F2F2F6]" />
                </div>
              </>
            )}

            {deactivatedMessage && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800 leading-relaxed">
                {deactivatedMessage}
              </div>
            )}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed">
                {error}
              </div>
            )}
            {info && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 leading-relaxed">
                {info}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'signup' && (
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                    Full legal name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full legal name"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl surface-input text-sm text-[#121117] outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1.5">
                  Work email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl surface-input text-sm text-[#121117] outline-none focus:bg-white focus:border-[#5B21B6]"
                  />
                </div>
              </div>

              {tab !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-neutral-600">Password</label>
                    {tab === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setTab('reset');
                          setError('');
                        }}
                        className="text-xs font-medium text-[#5B21B6] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl surface-input text-sm text-[#121117] outline-none focus:bg-white focus:border-[#5B21B6]"
                    />
                  </div>
                </div>
              )}

              {tab === 'login' && (
                <label className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-neutral-300 accent-[#5B21B6]"
                  />
                  Remember me on this device
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#121117] hover:bg-[#242230] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'Please wait...'
                    : tab === 'login'
                    ? 'Sign in'
                    : tab === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Tab switchers */}
            <div className="mt-5 text-center text-xs text-neutral-500">
              {tab === 'login' ? (
                <>
                  New to Foundpier?{' '}
                  <button
                    onClick={() => {
                      setTab('signup');
                      setError('');
                    }}
                    className="font-semibold text-[#5B21B6] hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setTab('login');
                      setError('');
                    }}
                    className="font-semibold text-[#5B21B6] hover:underline cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-[11.5px] text-neutral-400">
            Admin access is restricted to verified <span className="font-medium text-neutral-600">zjutsublack@gmail.com</span> accounts via Google Sign-In.
          </p>
        </div>
      </div>
    </div>
  );
};
