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
  accessToken?: string | null;
}

export const EmergencyDetailModal: React.FC<EmergencyDetailModalProps> = ({
  request,
  onClose,
  onPledgeResponse,
  onWithdrawPledge,
  canInspectResponders = false,
  accessToken,
}) => {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-red-500/40 p-6 sm:p-8 shadow-2xl shadow-red-950/60 animate-scale-up">
        <button
          onClick={onClose}
          className="btn-tactile absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
          aria-label="Close emergency detail"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Emergency header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative shrink-0">
            <span className="absolute inset-0 rounded-2xl border border-red-400/50 animate-ring-pulse pointer-events-none" />
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-700/40 relative">
              <ShieldAlert className="w-7 h-7" />
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-950 text-[11px] font-black uppercase tracking-wider text-red-400 border border-red-800/40">
              SZMC Hospital {request.urgency.toUpperCase()} Call
            </div>
            <h2 className="text-2xl font-black text-white mt-0.5">
              {request.bloodGroup} Blood Required
            </h2>
          </div>
        </div>

        {/* Info Grid */}
        <div className="rounded-2xl bg-neutral-900/80 border border-white/10 p-4.5 space-y-3 text-xs mb-5">
          <div className="flex items-center justify-between py-1 border-b border-white/5">
            <span className="text-neutral-400 flex items-center gap-2">
              <Droplet className="w-4 h-4 text-red-400" />
              <span>Units Needed:</span>
            </span>
            <span className="font-bold text-white text-sm">
              {request.unitsRequired} {request.unitsRequired === 1 ? 'Unit (Bag)' : 'Units (Bags)'}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-white/5">
            <span className="text-neutral-400 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Time Window:</span>
            </span>
            <span className="font-bold text-amber-300">
              {request.requiredDate} • {request.requiredTime}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-white/5 gap-3">
            <span className="text-neutral-400 flex items-center gap-2 shrink-0">
              <MapPin className="w-4 h-4 text-neutral-400" />
              <span>Location:</span>
            </span>
            <span className="font-medium text-white text-right">{request.hospitalLocation}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-white/5">
            <span className="text-neutral-400 flex items-center gap-2">
              <User className="w-4 h-4 text-neutral-400" />
              <span>Attendant:</span>
            </span>
            <span className="font-medium text-white">{request.requesterName}</span>
          </div>

          <div className="flex items-center justify-between py-1">
            <span className="text-neutral-400 flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Direct Hotline:</span>
            </span>
            {isPhoneMasked ? (
              <span className="font-mono font-semibold text-neutral-300">
                {request.contactPhone} (Sign in to reveal)
              </span>
            ) : (
              <a
                href={sanitizeTelHref(request.contactPhone)}
                className="font-mono font-bold text-emerald-400 hover:underline"
              >
                {request.contactPhone}
              </a>
            )}
          </div>
        </div>

        {/* Patient Clinical Info */}
        {request.additionalInfo && (
          <div className="p-3.5 rounded-xl bg-neutral-900/50 border border-white/5 text-xs text-neutral-300 mb-5">
            <p className="font-semibold text-neutral-200 mb-1">Clinical Context:</p>
            <p className="text-neutral-400">{request.additionalInfo}</p>
          </div>
        )}

        {/* Authorized Pledged Responders Roster (Request Owner & Admin Desk Only) */}
        {canInspectResponders && (
          <div className="mb-5 rounded-2xl bg-neutral-900/70 border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-red-400" />
                <span>Pledged SZMC Responders</span>
              </span>
              <span className="text-[11px] font-mono text-neutral-400 tabular-nums">
                {loadingResponders ? 'Loading...' : `${responders.length} donor${responders.length === 1 ? '' : 's'}`}
              </span>
            </div>
            {respondersError ? (
              <p className="text-[11px] text-red-300">{respondersError}</p>
            ) : !loadingResponders && responders.length === 0 ? (
              <p className="text-[11px] text-neutral-400">
                No donors have pledged yet. Use Share Alert to reach compatible SZMC batches quickly.
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {responders.map((resp) => (
                  <div
                    key={resp.id}
                    className="p-2.5 rounded-xl bg-neutral-950/80 border border-white/5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate flex items-center gap-1.5">
                        <span>{resp.fullName}</span>
                        <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 text-[10px] font-black">
                          {resp.bloodGroup}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {resp.batch} • {resp.districtArea}
                      </p>
                    </div>
                    {resp.phoneNumber.startsWith('Protected') ? (
                      <span className="text-[10px] text-neutral-400 shrink-0">Admin Desk</span>
                    ) : (
                      <a
                        href={sanitizeTelHref(resp.phoneNumber)}
                        className="text-[11px] font-mono font-bold text-emerald-400 hover:underline shrink-0"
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
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {pledged ? (
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 text-center space-y-2 animate-scale-up">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>You Pledged to Respond!</span>
            </div>
            <p className="text-xs text-neutral-300">
              The requester and Sondhani SZMC Duty Desk have been notified. Please report to the transfusion desk.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopyAlert}
                className="btn-tactile px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Alert Copied!' : 'Share Alert'}</span>
              </button>
              {onWithdrawPledge && !isClosed && (
                <button
                  type="button"
                  onClick={handleWithdraw}
                  disabled={withdrawing}
                  className="btn-tactile px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {withdrawing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />}
                  <span>{withdrawing ? 'Withdrawing...' : 'Withdraw Pledge'}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="btn-tactile px-5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyAlert}
              className="btn-tactile py-3 px-3.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10"
              title="Copy formatted emergency alert for WhatsApp or Messenger"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Share Alert'}</span>
            </button>
            {!isPhoneMasked && (
              <a
                href={sanitizeTelHref(request.contactPhone)}
                className="btn-tactile flex-1 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10"
              >
                <Phone className="w-4 h-4 text-red-400" />
                <span>Call Attendant</span>
              </a>
            )}
            <button
              onClick={handlePledge}
              disabled={loading}
              className="btn-tactile flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-red-700/40 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4 fill-white" />}
              <span>{loading ? 'Recording Pledge...' : 'I Can Donate'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

