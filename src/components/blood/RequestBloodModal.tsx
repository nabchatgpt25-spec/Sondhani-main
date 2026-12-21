import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldAlert,
  Droplet,
  MapPin,
  Calendar,
  Clock,
  Phone,
  User,
  AlertTriangle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { BloodGroup, BloodRequest, UrgencyLevel } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

export type BloodRequestDraft = Omit<
  BloodRequest,
  'id' | 'createdAt' | 'responsesCount' | 'status' | 'verifiedBy'
>;

interface RequestBloodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newRequest: BloodRequestDraft) => Promise<{ ok: boolean; error?: string }>;
}

export const RequestBloodModal: React.FC<RequestBloodModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [unitsRequired, setUnitsRequired] = useState<number>(1);
  const [hospitalLocation, setHospitalLocation] = useState<string>('SZMC Hospital, CCU Ward, Bogura');
  const [requiredDate, setRequiredDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [requiredTime, setRequiredTime] = useState<string>('Within 3 hours');
  const [urgency, setUrgency] = useState<UrgencyLevel>('urgent');
  const [requesterName, setRequesterName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [additionalInfo, setAdditionalInfo] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useModalScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!requesterName.trim() || !contactPhone.trim()) {
      setError('Please provide requester name and contact phone number so donors and Sondhani desk can reach you.');
      return;
    }

    setSubmitting(true);
    const result = await onSubmit({
      bloodGroup,
      unitsRequired,
      hospitalLocation: hospitalLocation.trim(),
      requiredDate,
      requiredTime: requiredTime.trim(),
      urgency,
      requesterName: requesterName.trim(),
      contactPhone: contactPhone.trim(),
      additionalInfo: additionalInfo.trim() || undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Unable to broadcast blood request. Please check your inputs and try again.');
      return;
    }

    setRequesterName('');
    setContactPhone('');
    setAdditionalInfo('');
    onClose();
  };

  const inputClass =
    'w-full min-h-[42px] py-2.5 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_-2px_rgba(121,26,53,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] text-[#171E26] dark:text-white text-[13px] font-medium placeholder-[#6B7280]/75 dark:placeholder-[#9BA6A3]/70 focus:outline-none focus:border-[#C81931]/55 dark:focus:border-[#F4A5B5]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Emergency Blood Request"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-xl my-auto rounded-[28px] p-[2px] animate-scale-up">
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
          className="pointer-events-none -top-16 -right-16 absolute w-40 h-40 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close request modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)]">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white leading-tight">
              Emergency Blood Request
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] mt-0.5">
              Quickly alert compatible donors near SZMC Hospital, Bogura
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FDF2F4]/90 dark:bg-[#2A1218]/90 backdrop-blur-md border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative space-y-3.5">
          {/* Group 1: Blood & Urgency */}
          <div className="rounded-2xl bg-white/55 dark:bg-white/[0.04] backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-none p-3.5 sm:p-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-2">
                1. Which blood group do you need? <span className="text-[#C81931]">*</span>
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {BLOOD_GROUPS.map((bg) => (
                  <button
                    type="button"
                    key={bg}
                    onClick={() => setBloodGroup(bg)}
                    className={`min-h-[38px] rounded-xl text-xs font-mono font-bold transition-all ${
                      bloodGroup === bg
                        ? 'bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white shadow-[0_6px_14px_-3px_rgba(185,28,44,0.48)] scale-[1.03]'
                        : 'bg-white/75 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#171E26] dark:text-white border border-white/90 dark:border-white/12'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                  Units (Bags)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setUnitsRequired(num)}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold transition-all ${
                        unitsRequired === num
                          ? 'bg-[#171E26] dark:bg-white text-white dark:text-[#12171E] shadow-xs'
                          : 'bg-white/75 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#171E26] dark:text-white border border-white/90 dark:border-white/12'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                  Urgency
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['normal', 'urgent', 'critical'] as UrgencyLevel[]).map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setUrgency(lvl)}
                      className={`min-h-[38px] rounded-xl text-[11px] font-bold capitalize transition-all ${
                        urgency === lvl
                          ? lvl === 'critical'
                            ? 'bg-gradient-to-b from-[#EE2B44] to-[#A61428] text-white shadow-xs'
                            : lvl === 'urgent'
                            ? 'bg-[#D97706] text-white shadow-xs'
                            : 'bg-[#2D6A4F] text-white shadow-xs'
                          : 'bg-white/75 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#4B5563] dark:text-[#D4D8D5] border border-white/90 dark:border-white/12'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Group 2: Where & When */}
          <div className="rounded-2xl bg-white/55 dark:bg-white/[0.04] backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-none p-3.5 sm:p-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                2. Hospital &amp; Ward
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={hospitalLocation}
                  onChange={(e) => setHospitalLocation(e.target.value)}
                  placeholder="e.g. SZMC Hospital, Surgery Ward 2, Bed 12"
                  className={`${inputClass} pl-10 pr-3.5`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                  Date Needed
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    required
                    value={requiredDate}
                    onChange={(e) => setRequiredDate(e.target.value)}
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-[#171E26] dark:text-white">
                    Time Window
                  </label>
                  <div className="flex items-center gap-1">
                    {['Right now', 'Within 3 hours'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setRequiredTime(preset)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                          requiredTime === preset
                            ? 'bg-[#761D32] text-white border-[#761D32]'
                            : 'bg-white/70 dark:bg-white/10 text-[#4B5563] dark:text-[#D4D8D5] border-white/80 dark:border-white/10 hover:bg-white'
                        }`}
                      >
                        {preset === 'Right now' ? 'Now' : '3 hrs'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <Clock className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={requiredTime}
                    onChange={(e) => setRequiredTime(e.target.value)}
                    placeholder="e.g. Within 2 hours, Today 4:00 PM"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Group 3: Contact Info */}
          <div className="rounded-2xl bg-white/55 dark:bg-white/[0.04] backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] dark:shadow-none p-3.5 sm:p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                  3. Your Name <span className="text-[#C81931]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    placeholder="e.g. Dr. Mahmud / Attendant"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                  Phone Number <span className="text-[#C81931]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                Patient Note <span className="font-normal text-[#6B7280] dark:text-[#9BA6A3]">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="e.g. Pre-operative cross-match ready, Cesarean section emergency..."
                className="w-full p-3 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 text-[#171E26] dark:text-white text-[13px] font-medium placeholder-[#6B7280]/75 dark:placeholder-[#9BA6A3]/70 focus:outline-none focus:border-[#C81931]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#FDF2F4]/80 dark:bg-[#2A1218]/75 backdrop-blur-md border border-[#B92F45]/25 flex items-start gap-2.5 text-[11.5px] text-[#641626] dark:text-[#FAD7DD]">
            <AlertTriangle className="w-4 h-4 text-[#C81931] dark:text-[#F87171] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Critical alerts notify compatible donors immediately; standard requests are triaged by the Sondhani SZMC Desk.
            </p>
          </div>

          <div className="pt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile min-h-[44px] px-5 py-2 rounded-full bg-white/70 hover:bg-white dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-white/90 dark:border-white/15 text-[#171E26] dark:text-white text-xs font-semibold shadow-xs transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile min-h-[44px] flex-1 sm:flex-initial px-6 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Droplet className="w-4 h-4 fill-white" />}
              <span>{submitting ? 'Submitting...' : 'Broadcast Request'}</span>
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
