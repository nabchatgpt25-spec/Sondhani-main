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
} from 'lucide-react';
import { BloodRequest } from '../../types';

interface EmergencyDetailModalProps {
  request: BloodRequest | null;
  onClose: () => void;
  onPledgeResponse: (requestId: string) => Promise<{ ok: boolean; error?: string }>;
}

export const EmergencyDetailModal: React.FC<EmergencyDetailModalProps> = ({
  request,
  onClose,
  onPledgeResponse,
}) => {
  const [pledged, setPledged] = useState(Boolean(request?.hasPledged));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPledged(Boolean(request?.hasPledged));
    setLoading(false);
    setError(null);
  }, [request?.id, request?.hasPledged]);

  if (!request) return null;

  const isPhoneMasked = request.contactPhone.includes('*');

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-red-500/40 p-6 sm:p-8 shadow-2xl shadow-red-950/60">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Close emergency detail"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Emergency header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-700/40 animate-pulse">
            <ShieldAlert className="w-7 h-7" />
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
            <span className="font-bold text-white text-sm">{request.unitsRequired} Units (Bags)</span>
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
                href={`tel:${request.contactPhone}`}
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

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {pledged ? (
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>You Pledged to Respond!</span>
            </div>
            <p className="text-xs text-neutral-300">
              The requester and Sondhani SZMC Duty Desk have been notified. Please report to the transfusion desk.
            </p>
            <button
              onClick={onClose}
              className="mt-1 px-5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {!isPhoneMasked && (
              <a
                href={`tel:${request.contactPhone}`}
                className="flex-1 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10"
              >
                <Phone className="w-4 h-4 text-red-400" />
                <span>Call Attendant</span>
              </a>
            )}
            <button
              onClick={handlePledge}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-red-700/40 flex items-center justify-center gap-2"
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
