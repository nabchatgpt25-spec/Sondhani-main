import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Droplet,
  MapPin,
  Phone,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { AuthUser, BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';

export interface RecoveryCredentials {
  accessToken?: string;
  tokenHash?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup' | 'forgot' | 'recovery';
  recoveryCredentials?: RecoveryCredentials | null;
  onClose: () => void;
  bootstrapNeedsSuperAdmin: boolean;
  onAuthSuccess: (payload: { accessToken: string; user: AuthUser; donor: Donor }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  recoveryCredentials = null,
  onClose,
  bootstrapNeedsSuperAdmin,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'recovery'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [batch, setBatch] = useState('SZMC 2nd Year MBBS');
  const [districtArea, setDistrictArea] = useState('SZMC Campus, Bogura');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [claimSuperAdmin, setClaimSuperAdmin] = useState(bootstrapNeedsSuperAdmin);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    setClaimSuperAdmin(bootstrapNeedsSuperAdmin);
  }, [bootstrapNeedsSuperAdmin]);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError(null);
    setInfoMessage(null);
    setLoading(false);
    setConfirmPassword('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialMode, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (mode === 'recovery') {
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setLoading(true);
      try {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessToken: recoveryCredentials?.accessToken,
            tokenHash: recoveryCredentials?.tokenHash,
            newPassword: password,
          }),
        });
        const data = await res.json().catch(() => ({}));
        setLoading(false);
        if (!res.ok) {
          setError(data?.error || 'Unable to reset your password. Request a new link.');
          return;
        }
        setPassword('');
        setConfirmPassword('');
        if (data?.accessToken && data?.user && data?.donor) {
          onAuthSuccess({
            accessToken: data.accessToken,
            user: data.user,
            donor: data.donor,
          });
          onClose();
          return;
        }
        setInfoMessage(data?.message || 'Password updated! Sign in with your new password.');
        setMode('login');
      } catch {
        setError('Unable to reach the authentication server. Please try again.');
        setLoading(false);
      }
      return;
    }

    setLoading(true);

    try {
      if (mode === 'forgot') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        setLoading(false);
        if (!res.ok) {
          setError(data?.error || 'Unable to process password reset request.');
          return;
        }
        setInfoMessage(
          data?.message || 'If an account matches that email, password reset instructions have been sent.'
        );
        return;
      }

      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : {
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              bloodGroup,
              batch: batch.trim(),
              districtArea: districtArea.trim(),
              phoneNumber: phoneNumber.trim(),
              claimSuperAdmin: bootstrapNeedsSuperAdmin ? claimSuperAdmin : false,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Authentication failed. Please verify your credentials.');
        setLoading(false);
        return;
      }

      onAuthSuccess({
        accessToken: data.accessToken,
        user: data.user,
        donor: data.donor,
      });
      setPassword('');
      setLoading(false);
      onClose();
    } catch {
      setError('Unable to reach the authentication server. Please try again.');
      setLoading(false);
    }
  };

  const inputClass =
    'w-full py-2.5 rounded-xl border border-[#E2DDD5] dark:border-[#232B33] bg-[#F7F5F1] dark:bg-[#0B0E11] text-[#202A29] dark:text-[#F4F2ED] placeholder:text-[#525E5C]/70 text-xs focus:outline-none focus:border-[#761D32]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Sondhani SZMC Account"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] p-6 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close sign in dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-[#761D32] text-white shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#202A29] dark:text-[#F4F2ED]">
              {mode === 'recovery' ? 'Set New Password' : 'Sondhani SZMC Account'}
            </h2>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              {mode === 'recovery'
                ? 'Choose a new password for your Sondhani account'
                : 'Email & password authentication via Supabase'}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        {mode !== 'recovery' && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl mb-5 border border-[#E2DDD5] dark:border-[#232B33] bg-[#EFECE5] dark:bg-[#161D24]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfoMessage(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-[#761D32] text-white shadow-sm'
                  : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setInfoMessage(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'signup'
                  ? 'bg-[#761D32] text-white shadow-sm'
                  : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#B92F45]/10 border border-[#B92F45]/35 text-xs text-[#B92F45] dark:text-[#F4A5B5]">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#EAF3EF] dark:bg-[#142921] border border-[#8CA69A]/50 text-xs text-[#234036] dark:text-[#A3D1BD] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Tanvir Hossain"
                    className={`${inputClass} pl-9 pr-3`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                    Blood Group
                  </label>
                  <div className="relative">
                    <Droplet className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                      className={`${inputClass} pl-9 pr-3`}
                    >
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                    Batch / Role
                  </label>
                  <input
                    type="text"
                    required
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="SZMC 3rd Year"
                    className={`${inputClass} px-3`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="017XX-XXXXXX"
                      className={`${inputClass} pl-9 pr-3`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                    Campus / Area
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={districtArea}
                      onChange={(e) => setDistrictArea(e.target.value)}
                      placeholder="Bogura"
                      className={`${inputClass} pl-9 pr-3`}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {mode !== 'recovery' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@szmc.edu.bd"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3]">
                  {mode === 'recovery' ? 'New Password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setInfoMessage(null);
                    }}
                    className="text-[11px] text-[#761D32] dark:text-[#F4A5B5] hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'recovery' || mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>
          )}

          {mode === 'recovery' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>
          )}

          {mode === 'signup' && bootstrapNeedsSuperAdmin && (
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#E2DDD5] dark:border-[#232B33] bg-[#F7F5F1] dark:bg-[#0B0E11] cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={claimSuperAdmin}
                onChange={(e) => setClaimSuperAdmin(e.target.checked)}
                className="mt-0.5 accent-[#761D32]"
              />
              <div>
                <div className="font-semibold flex items-center gap-1.5 text-[#202A29] dark:text-[#F4F2ED]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#92621A] dark:text-amber-300" />
                  <span>Initialize Primary Super Admin Account</span>
                </div>
                <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                  No Super Admin exists yet. Check this to grant full governance, role management, and live site customization to this first account.
                </p>
              </div>
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? 'Sign In to Sondhani'
                : mode === 'signup'
                ? 'Create Account'
                : mode === 'recovery'
                ? 'Update Password'
                : 'Send Reset Link'}
            </span>
          </button>

          {(mode === 'forgot' || mode === 'recovery') && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfoMessage(null);
              }}
              className="w-full py-2 text-xs text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]"
            >
              Back to Sign In
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
