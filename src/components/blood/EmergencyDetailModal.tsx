import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldAlert,
  MapPin,
  Clock,
  Droplet,
  Phone,
  Heart,
  CheckCircle2,
  User,
  Loader2,
  AlertCircle,
  Share2,
  Check,
  Users,
  Undo2,
} from 'lucide-react';
import { BloodRequest } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

interface ResponderSummary {
  id: string;
  fullName: string;
  bloodGroup: string;
  batch: string;
  districtArea: string;
  phoneNumber: string;
  isVerifiedDonor: boolean;
}

interface EmergencyDetailModalProps {
  request: BloodRequest | null;
  onClose: () => void;
  onPledgeResponse: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  onWithdrawPledge?: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
  canInspectResponders?: boolean;
  isSignedIn?: boolean;
  accessToken?: string | null;
}

export const EmergencyDetailModal: React.FC<EmergencyDetailModalProps> = ({
  request,
  onClose,
  onPledgeResponse,
  onWithdrawPledge,
  canInspectResponders = false,
  isSignedIn = false,
  accessToken,
}) => {
  useModalScrollLock(Boolean(request));

  const [pledged, setPledged] = useState(Boolean(request?.hasPledged));
  const [loading, setLoading] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [responders, setResponders] = useState<ResponderSummary[]>([]);
  const [loadingResponders, setLoadingResponders] = useState(false);
  const [respondersError, setRespondersError] = useState<string | null>(null);

  useEffect(() => {
    setPledged(Boolean(request?.hasPledged));
    setLoading(false);
    setWithdrawing(false);
    setError(null);
    setCopied(false);
  }, [request?.id, request?.hasPledged]);

  useEffect(() => {
    if (!request || !canInspectResponders) {
      setResponders([]);
      setRespondersError(null);
      return;
    }
    let cancelled = false;
    setLoadingResponders(true);
    setRespondersError(null);
    fetch(`/api/requests/${encodeURIComponent(request.id)}/responders`, {
      credentials: 'same-origin',
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || 'Unable to load pledged responders right now.');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.responders)) {
          setResponders(data.responders);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResponders([]);
          setRespondersError(err instanceof Error ? err.message : 'Unable to load pledged responders right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingResponders(false);
      });
    return () => {
      cancelled = true;
    };
  }, [request?.id, request?.responsesCount, canInspectResponders, accessToken]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  if (!request) return null;

  const isPhoneMasked =
    request.contactPhone.includes('*') ||
    request.contactPhone.includes('•') ||
    request.contactPhone.toLowerCase().includes('protected');

  const handleCopyAlert = async () => {
    const shareText = [
      `[${request.urgency.toUpperCase()} BLOOD REQUEST — SONDHANI SZMC]`,
      `Blood Group: ${request.bloodGroup} (${request.unitsRequired} unit${request.unitsRequired > 1 ? 's' : ''})`,
      `Location: ${request.hospitalLocation}`,
      `When: ${request.requiredDate} • ${request.requiredTime}`,
      `Attendant: ${request.requesterName}`,
      `Respond on Sondhani SZMC: ${window.location.origin}/?tab=blood_requests`,
    ].join('\n');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard copy is unavailable in this browser.');
    }
  };

  const handlePledge = async () => {
    if (pledged || loading) return;
    setError(null);
    setLoading(true);
    const result = await onPledgeResponse(request.id);
    setLoading(false);
    if (result.ok) {
      setPledged(true);
    } else if (result.error) {
      setError(result.error);
    }
  };

  const handleWithdraw = async () => {
    if (!onWithdrawPledge || !pledged || withdrawing) return;
    setError(null);
    setWithdrawing(true);
    const result = await onWithdrawPledge(request.id);
    setWithdrawing(false);
    if (result.ok) {
      setPledged(false);
    } else if (result.error) {
      setError(result.error);
    }
  };

  const isClosed =
    request.status === 'fulfilled' || request.status === 'rejected' || request.status === 'expired';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`${request.bloodGroup} Blood Required`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg my-auto rounded-[28px] p-[2px] animate-scale-up">
        <span aria-hidden="true" className="pro-modal-aura">
          <span className="pro-modal-spinner" />
        </span>
        <span aria-hidden="true" className="pro-modal-ring">
          <span className="pro-modal-spinner" />
        </span>
        <div className="relative z-10 w-full overflow-hidden rounded-[26px] bg-[linear-gradient(145deg,rgba(255,255,255,0.94),rgba(255,244,247,0.86))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.94),rgba(14,18,24,0.88))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/70 dark:border-white/15 p-5 sm:p-7 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.28),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] max-h-[92vh] overflow-y-auto">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close emergency detail"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Emergency header */}
        <div className="relative flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-[17px] sm:text-lg font-bold text-[#171E26] dark:text-white leading-tight">
                {request.bloodGroup} Blood Required
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white text-[11px] font-bold uppercase shadow-[0_4px_10px_-2px_rgba(185,28,44,0.45)]">
                {request.urgency}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9BA6A3] font-medium">
              SZMC Hospital · {request.unitsRequired} {request.unitsRequired === 1 ? 'Unit' : 'Units'} Needed
            </p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="relative rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-md border border-white/90 dark:border-white/12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-none p-4 space-y-2.5 text-xs mb-4">
          <div className="flex items-center justify-between py-1 border-b border-black/[0.06] dark:border-white/10">
            <span className="text-[#4B5563] dark:text-[#9BA6A3] flex items-center gap-2">
              <Droplet className="w-4 h-4 text-[#C81931] dark:text-[#F4A5B5]" />
              <span>Units Needed</span>
            </span>
            <span className="font-mono font-bold text-[#171E26] dark:text-white text-sm tabular-nums">
              {request.unitsRequired} {request.unitsRequired === 1 ? 'Unit (Bag)' : 'Units (Bags)'}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-black/[0.06] dark:border-white/10">
            <span className="text-[#4B5563] dark:text-[#9BA6A3] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#92621A] dark:text-[#FBBF24]" />
              <span>Time Window</span>
            </span>
            <span className="font-mono font-semibold text-[#92621A] dark:text-[#FBBF24] tabular-nums">
              {request.requiredDate} · {request.requiredTime}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-black/[0.06] dark:border-white/10 gap-3">
            <span className="text-[#4B5563] dark:text-[#9BA6A3] flex items-center gap-2 shrink-0">
              <MapPin className="w-4 h-4" />
              <span>Location</span>
            </span>
            <span className="font-medium text-[#171E26] dark:text-white text-right">
              {request.hospitalLocation}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-black/[0.06] dark:border-white/10">
            <span className="text-[#4B5563] dark:text-[#9BA6A3] flex items-center gap-2">
              <User className="w-4 h-4" />
              <span>Attendant</span>
            </span>
            <span className="font-medium text-[#171E26] dark:text-white">{request.requesterName}</span>
          </div>

          <div className="flex items-center justify-between py-1 gap-2">
            <span className="text-[#4B5563] dark:text-[#9BA6A3] flex items-center gap-2 shrink-0">
              <Phone className="w-4 h-4 text-[#1E4033] dark:text-[#A3D1BD]" />
              <span>Direct Hotline</span>
            </span>
            {isPhoneMasked ? (
              <span className="font-mono font-semibold text-[#4B5563] dark:text-[#9BA6A3] text-right">
                {request.contactPhone} ({isSignedIn ? 'Pledge below to reveal' : 'Sign in & pledge to reveal'})
              </span>
            ) : (
              <a
                href={sanitizeTelHref(request.contactPhone)}
                className="font-mono font-bold text-[#1E4033] dark:text-[#A3D1BD] hover:underline"
              >
                {request.contactPhone}
              </a>
            )}
          </div>
        </div>

        {/* Patient Clinical Info */}
        {request.additionalInfo && (
          <div className="relative p-3.5 rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-md border border-white/90 dark:border-white/12 text-xs mb-4">
            <p className="font-semibold text-[#171E26] dark:text-white mb-1">Clinical Context</p>
            <p className="text-[#4B5563] dark:text-[#9BA6A3] leading-relaxed">{request.additionalInfo}</p>
          </div>
        )}

        {/* Authorized Pledged Responders Roster */}
        {canInspectResponders && (
          <div className="relative mb-4 rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-md border border-white/90 dark:border-white/12 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#171E26] dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
                <span>Pledged SZMC Responders</span>
              </span>
              <span className="text-[11px] font-mono text-[#4B5563] dark:text-[#9BA6A3] tabular-nums">
                {loadingResponders ? 'Loading...' : `${responders.length} donor${responders.length === 1 ? '' : 's'}`}
              </span>
            </div>
            {respondersError ? (
              <p className="text-[11px] text-[#C81931] dark:text-[#F87171]">{respondersError}</p>
            ) : !loadingResponders && responders.length === 0 ? (
              <p className="text-[11px] text-[#4B5563] dark:text-[#9BA6A3]">
                No donors have pledged yet. Use Share Alert to reach compatible SZMC batches quickly.
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {responders.map((resp) => (
                  <div
                    key={resp.id}
                    className="p-2.5 rounded-2xl bg-white/80 dark:bg-white/[0.06] border border-white/95 dark:border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#171E26] dark:text-white flex flex-wrap items-center gap-1.5 break-words">
                        <span>{resp.fullName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white text-[10px] font-bold shrink-0">
                          {resp.bloodGroup}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4B5563] dark:text-[#9BA6A3] truncate">
                        {resp.batch} · {resp.districtArea}
                      </p>
                    </div>
                    {resp.phoneNumber.startsWith('Protected') ? (
                      <span className="text-[10px] text-[#4B5563] dark:text-[#9BA6A3] shrink-0">Admin Desk</span>
                    ) : (
                      <a
                        href={sanitizeTelHref(resp.phoneNumber)}
                        className="text-[11px] font-mono font-bold text-[#1E4033] dark:text-[#A3D1BD] hover:underline shrink-0"
                      >
                        {resp.phoneNumber}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FDF2F4]/90 dark:bg-[#2A1218]/90 backdrop-blur-md border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {pledged ? (
          <div className="relative p-4 rounded-2xl bg-[#ECF7F2]/75 dark:bg-[#132920]/65 backdrop-blur-md border border-[#8CA69A]/45 dark:border-[#8CA69A]/25 text-center space-y-2 animate-scale-up">
            <div className="flex items-center justify-center gap-1.5 text-[#1E4033] dark:text-[#A3D1BD] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>You Pledged to Respond!</span>
            </div>
            <p className="text-xs text-[#3E524B] dark:text-[#9BA6A3]">
              The requester and Sondhani SZMC Duty Desk have been notified. Please report to the transfusion desk.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopyAlert}
                className="btn-tactile min-h-[38px] px-4 py-1.5 rounded-full bg-white/80 hover:bg-white dark:bg-white/10 border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1E4033]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Alert Copied!' : 'Share Alert'}</span>
              </button>
              {onWithdrawPledge && !isClosed && (
                <button
                  type="button"
                  onClick={handleWithdraw}
                  disabled={withdrawing}
                  className="btn-tactile min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white dark:bg-white/10 text-[#4B5563] dark:text-[#D4D8D5] border border-white/95 dark:border-white/15 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {withdrawing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />}
                  <span>{withdrawing ? 'Withdrawing...' : 'Withdraw Pledge'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="btn-tactile min-h-[38px] px-5 py-1.5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white text-xs font-semibold shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="relative flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyAlert}
              className="btn-tactile min-h-[44px] py-2 px-4 rounded-full bg-white/75 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all"
              title="Copy formatted emergency alert for WhatsApp or Messenger"
            >
              {copied ? <Check className="w-4 h-4 text-[#1E4033]" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Share Alert'}</span>
            </button>
            {!isPhoneMasked && (
              <a
                href={sanitizeTelHref(request.contactPhone)}
                className="btn-tactile min-h-[44px] flex-1 py-2 px-4 rounded-full bg-white/75 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
              >
                <Phone className="w-4 h-4 text-[#C81931] dark:text-[#F4A5B5]" />
                <span>Call Attendant</span>
              </a>
            )}
            <button
              type="button"
              onClick={handlePledge}
              disabled={loading}
              className="btn-tactile min-h-[44px] flex-1 py-2 px-5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4 fill-white" />}
              <span>{loading ? 'Recording Pledge...' : 'I Can Donate'}</span>
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
