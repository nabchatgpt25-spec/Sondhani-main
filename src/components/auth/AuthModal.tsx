import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Droplet,
  MapPin,
  Phone,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { AuthUser, BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { isTrustedOAuthOrigin } from '../../utils/oauthOrigin';
import { loadRememberMePreference, loadSavedEmail } from '../../utils/authSession';
import { SondhaniLogo } from '../common/SondhaniLogo';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

type SocialProvider = 'google' | 'facebook';

export interface RecoveryCredentials {
  accessToken?: string;
  tokenHash?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup' | 'forgot' | 'recovery';
  recoveryCredentials?: RecoveryCredentials | null;
  onClose: () => void;
  onAuthSuccess: (payload: { accessToken: string; user: AuthUser; donor: Donor; rememberMe?: boolean }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  recoveryCredentials = null,
  onClose,
  onAuthSuccess,
}) => {
  useModalScrollLock(isOpen);

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'recovery'>(initialMode);
  const [email, setEmail] = useState(() => loadSavedEmail());
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [batch, setBatch] = useState('Z-34');
  const [districtArea, setDistrictArea] = useState('SZMC Campus, Bogura');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [rememberMe, setRememberMe] = useState<boolean>(() => loadRememberMePreference());
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<SocialProvider | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const oauthCompletedRef = useRef(false);

  const stopOAuthPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const hydrateOAuthSession = useCallback(
    async (silentIfMissing = false) => {
      try {
        const res = await fetch('/api/auth/oauth/session', {
          credentials: 'same-origin',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.accessToken || !data?.user || !data?.donor) {
          if (!silentIfMissing) {
            setError(data?.error || 'Could not complete sign-in. Please try again.');
          }
          setOauthLoading(null);
          return false;
        }
        oauthCompletedRef.current = true;
        onAuthSuccess({
          accessToken: data.accessToken,
          user: data.user,
          donor: data.donor,
          rememberMe: true,
        });
        setOauthLoading(null);
        onClose();
        return true;
      } catch {
        if (!silentIfMissing) {
          setError('Unable to verify sign-in session. Please try again.');
        }
        setOauthLoading(null);
        return false;
      }
    },
    [onAuthSuccess, onClose]
  );

  useEffect(() => {
    if (!isOpen) {
      stopOAuthPolling();
      setOauthLoading(null);
      return;
    }
    setMode(initialMode);
    setRememberMe(loadRememberMePreference());
    if (initialMode === 'login') {
      const saved = loadSavedEmail();
      if (saved) setEmail((prev) => prev || saved);
    }
    setError(null);
    setInfoMessage(null);
    setLoading(false);
    setOauthLoading(null);
    setConfirmPassword('');
    oauthCompletedRef.current = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopOAuthPolling();
    };
  }, [isOpen, initialMode, onClose, stopOAuthPolling]);

  useEffect(() => {
    if (!isOpen) return;

    const onMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (popupRef.current && event.source !== null && event.source !== popupRef.current) return;

      const msgType = event.data?.type;
      if (msgType === 'OAUTH_AUTH_SUCCESS') {
        stopOAuthPolling();
        if (popupRef.current && !popupRef.current.closed) {
          popupRef.current.close();
        }
        popupRef.current = null;
        void hydrateOAuthSession(false);
      } else if (msgType === 'OAUTH_AUTH_ERROR') {
        stopOAuthPolling();
        if (popupRef.current && !popupRef.current.closed) {
          popupRef.current.close();
        }
        popupRef.current = null;
        setOauthLoading(null);
        setError(
          typeof event.data?.error === 'string' && event.data.error
            ? event.data.error
            : 'Social authentication failed. Please try again.'
        );
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isOpen, stopOAuthPolling, hydrateOAuthSession]);

  if (!isOpen) return null;

  const handleOAuthStart = async (provider: SocialProvider) => {
    setError(null);
    setInfoMessage(null);
    oauthCompletedRef.current = false;
    stopOAuthPolling();

    const width = 520;
    const height = 640;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
    const popup = window.open(
      'about:blank',
      `sondhani_oauth_${provider}`,
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );

    if (!popup || popup.closed) {
      setError('Pop-up blocked by your browser. Please allow pop-ups for this site to continue.');
      return;
    }

    popupRef.current = popup;
    setOauthLoading(provider);

    try {
      const oauthMode = mode === 'signup' ? 'signup' : 'login';
      const res = await fetch(`/api/auth/url?provider=${provider}&mode=${oauthMode}`, {
        credentials: 'same-origin',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data?.url !== 'string') {
        if (!popup.closed) popup.close();
        popupRef.current = null;
        setOauthLoading(null);
        setError(data?.error || 'Social sign-in is currently unavailable.');
        return;
      }

      popup.location.href = data.url;
      pollTimerRef.current = window.setInterval(() => {
        if (!popupRef.current || popupRef.current.closed) {
          stopOAuthPolling();
          popupRef.current = null;
          if (!oauthCompletedRef.current) {
            window.setTimeout(() => {
              if (!oauthCompletedRef.current) {
                void hydrateOAuthSession(true);
              }
            }, 150);
          }
        }
      }, 500);
    } catch {
      if (!popup.closed) popup.close();
      popupRef.current = null;
      setOauthLoading(null);
      setError('Unable to start social authentication. Please try again.');
    }
  };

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
            rememberMe: true,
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
          ? { email: email.trim(), password, rememberMe }
          : {
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              bloodGroup,
              batch: batch.trim(),
              districtArea: districtArea.trim(),
              phoneNumber: phoneNumber.trim(),
              rememberMe,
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
        rememberMe: typeof data.rememberMe === 'boolean' ? data.rememberMe : rememberMe,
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
          {mode === 'recovery' ? (
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)]">
              <Lock className="w-5 h-5" />
            </div>
          ) : (
            <SondhaniLogo
              className="w-12 h-12 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.28)]"
              rounded="rounded-2xl"
            />
          )}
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

        {(mode === 'login' || mode === 'signup') && (
          <div className="mb-4 space-y-2.5">
            <button
              type="button"
              disabled={loading || oauthLoading !== null}
              onClick={() => void handleOAuthStart('google')}
              className="btn-tactile w-full min-h-[44px] px-4 py-2.5 rounded-2xl border border-[#E2DDD5] dark:border-white/15 bg-white hover:bg-[#FAF8F5] dark:bg-white/[0.08] dark:hover:bg-white/[0.13] text-[#171E26] dark:text-white text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)] disabled:opacity-60 transition-all"
            >
              {oauthLoading === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#4285F4]" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              )}
              <span>{mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              disabled={loading || oauthLoading !== null}
              onClick={() => void handleOAuthStart('facebook')}
              className="btn-tactile w-full min-h-[44px] px-4 py-2.5 rounded-2xl border border-[#1877F2]/90 bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_6px_16px_-4px_rgba(24,119,242,0.45)] disabled:opacity-60 transition-all"
            >
              {oauthLoading === 'facebook' ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
                </svg>
              )}
              <span>{mode === 'signup' ? 'Sign up with Facebook' : 'Continue with Facebook'}</span>
            </button>

            <div className="relative py-1.5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#E2DDD5] dark:bg-white/15" />
              <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9BA6A3] whitespace-nowrap">
                or continue with email
              </span>
              <span className="h-px flex-1 bg-[#E2DDD5] dark:bg-white/15" />
            </div>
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
                  autoComplete="username"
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

          {(mode === 'login' || mode === 'signup') && (
            <label className="flex items-center justify-between gap-2.5 px-1 py-0.5 cursor-pointer select-none">
              <span className="flex items-center gap-2 text-xs font-medium text-[#374151] dark:text-[#D1D5DB]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D1D5DB] dark:border-white/25 text-[#C81931] focus:ring-[#C81931]/30 accent-[#C81931] cursor-pointer"
                />
                Keep me signed in
              </span>
              <span className="text-[11px] text-[#6B7280] dark:text-[#9BA6A3]">
                {rememberMe ? 'Saved for 30 days' : 'This session only'}
              </span>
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
