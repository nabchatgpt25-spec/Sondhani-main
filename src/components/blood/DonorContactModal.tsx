import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Send, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Donor } from '../../types';
import { maskPhoneNumber } from '../../utils/bloodUtils';
import { DonorAvatar } from '../common/DonorAvatar';

interface DonorContactModalProps {
  donor: Donor | null;
  accessToken?: string | null;
  defaultRequesterName?: string;
  onClose: () => void;
  onDispatched?: (message: string) => void;
}

export const DonorContactModal: React.FC<DonorContactModalProps> = ({
  donor,
  accessToken,
  defaultRequesterName = '',
  onClose,
  onDispatched,
}) => {
  const [reason, setReason] = useState('Emergency Blood Transfusion at SZMC');
  const [requesterName, setRequesterName] = useState(defaultRequesterName);
  const [requesterPhone, setRequesterPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSent(false);
    setError(null);
    setLoading(false);
    setReason('Emergency Blood Transfusion at SZMC');
    setRequesterName(defaultRequesterName);
    setRequesterPhone('');
  }, [donor?.id, defaultRequesterName]);

  useEffect(() => {
    if (!donor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [donor, onClose]);

  if (!donor) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/donors/${encodeURIComponent(donor.id)}/contact-request`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          reason: reason.trim(),
          requesterName: requesterName.trim(),
          requesterPhone: requesterPhone.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Unable to send contact request.');
        setLoading(false);
        return;
      }
      setSent(true);
      setLoading(false);
      onDispatched?.(data?.message || `Contact request sent to ${donor.fullName}.`);
    } catch {
      setError('Network error while dispatching request. Please try again.');
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-7 shadow-xl animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close contact dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pr-8">
          <DonorAvatar src={donor.avatarUrl} name={donor.fullName} className="w-12 h-12 rounded-xl" />
          <div>
            <h3 className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED]">
              {donor.fullName}
            </h3>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] font-mono">
              {donor.bloodGroup} · {donor.batch}
            </p>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="p-3.5 rounded-xl bg-[#8CA69A]/15 dark:bg-[#8CA69A]/10 border border-[#8CA69A]/35 text-xs space-y-1 mb-5">
          <div className="flex items-center gap-1.5 font-semibold text-[#234036] dark:text-[#A3D1BD]">
            <ShieldCheck className="w-4 h-4" />
            <span>Sondhani SZMC Privacy Shield</span>
          </div>
          <p className="text-[#525E5C] dark:text-[#9BA6A3] text-[11px] leading-relaxed">
            In compliance with Sondhani rules, direct numbers remain protected (
            {donor.phoneNumber
              ? donor.phoneNumber.includes('•') ||
                donor.phoneNumber.includes('*') ||
                donor.phoneNumber.toLowerCase().includes('protected')
                ? donor.phoneNumber
                : maskPhoneNumber(donor.phoneNumber)
              : 'Protected'}
            ). Submitting this request sends an alert directly to {donor.fullName}&apos;s portal notifications and the Sondhani desk.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#8CA69A]/20 text-[#234036] dark:text-[#A3D1BD] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-display font-bold text-[#202A29] dark:text-[#F4F2ED] text-base">
              Contact Request Dispatched
            </h4>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] max-w-xs mx-auto leading-relaxed">
              {donor.fullName} has been notified of your need via Sondhani alerts. You may also contact the Sondhani Emergency Room (SZMC 1st Floor).
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 min-h-[40px] px-6 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] text-xs font-semibold"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">
                Reason for Contact
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Dr. Nafis"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">
                  Your Phone #
                </label>
                <input
                  type="tel"
                  required
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{loading ? 'Sending...' : 'Send Request'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
