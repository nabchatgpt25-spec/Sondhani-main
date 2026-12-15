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
  Eye,
  EyeOff,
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
  const [batch, setBatch] = useState('Z-34');
  const [districtArea, setDistrictArea] = useState('SZMC Campus, Bogura');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [claimSuperAdmin, setClaimSuperAdmin] = useState(bootstrapNeedsSuperAdmin);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
    'w-full min-h-[44px] py-2.5 rounded-2xl border border-white/90 dark:border-white/15 bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.11] backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_-2px_rgba(121,26,53,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] text-[#171E26] dark:text-white placeholder:text-[#6B7280]/75 dark:placeholder:text-[#9BA6A3]/70 text-[13px] font-medium focus:outline-none focus:border-[#C81931]/55 dark:focus:border-[#F4A5B5]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Sondhani SZMC Account"
    >
      <div className="relative w-full max-w-md rounded-[28px] p-[2px] animate-scale-up">
        <span aria-hidden="true" className="pro-modal-aura">
          <span className="pro-modal-spinner" />
        </span>
        <span aria-hidden="true" className="pro-modal-ring">
          <span className="pro-modal-spinner" />
        </span>
        <div className="relative z-10 w-full overflow-hidden rounded-[26px] bg-[linear-gradient(145deg,rgba(255,255,255,0.94),rgba(255,244,247,0.86))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.94),rgba(14,18,24,0.88))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/70 dark:border-white/15 text-[#171E26] dark:text-white p-5 sm:p-7 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.28),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] max-h-[92vh] overflow-y-auto">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close sign in dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[#171E26] dark:text-white leading-tight">
              {mode === 'recovery' ? 'Set New Password' : 'Sondhani SZMC Account'}
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] mt-0.5">
              {mode === 'recovery'
                ? 'Choose a new password for your Sondhani account'
                : 'Sign in or register as a verified SZMC donor'}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        {mode !== 'recovery' && (
          <div className="relative grid grid-cols-2 gap-1 p-1 rounded-full mb-5 border border-white/85 dark:border-white/12 bg-white/55 dark:bg-white/[0.06] backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-none">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfoMessage(null);
              }}
              className={`min-h-[36px] py-1.5 rounded-full text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white shadow-[0_6px_14px_-4px_rgba(185,28,44,0.5)]'
                  : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#171E26] dark:hover:text-white'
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
              className={`min-h-[36px] py-1.5 rounded-full text-xs font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white shadow-[0_6px_14px_-4px_rgba(185,28,44,0.5)]'
                  : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#171E26] dark:hover:text-white'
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
                    placeholder="Z-34"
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
                <Lock className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'recovery' || mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={`${inputClass} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#6B7280] hover:text-[#171E26] dark:text-[#9BA6A3] dark:hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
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
            className="btn-tactile w-full min-h-[44px] py-2.5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 text-white font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-60 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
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
    </div>
  );
};
