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
    'w-full py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs placeholder-[#525E5C] dark:placeholder-[#9BA6A3] focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-xl my-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-xl animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close request modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5 mb-6 pr-8">
          <div className="p-3 rounded-xl bg-[#B92F45] text-white shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
              Emergency Blood Request
            </h2>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Shaheed Ziaur Rahman Medical College (SZMC), Bogura
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-2">
              Required Blood Group <span className="text-[#B92F45]">*</span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setBloodGroup(bg)}
                  className={`py-2 rounded-xl text-xs font-mono font-bold transition-colors ${
                    bloodGroup === bg
                      ? 'bg-[#761D32] text-white'
                      : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Units (Bags) Required
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setUnitsRequired(num)}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      unitsRequired === num
                        ? 'bg-[#202A29] dark:bg-[#F4F2ED] text-white dark:text-[#12171E]'
                        : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33]'
                    }`}
                  >
                    {num} {num === 1 ? 'Unit' : 'Units'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['normal', 'urgent', 'critical'] as UrgencyLevel[]).map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setUrgency(lvl)}
                    className={`py-2 rounded-xl text-[11px] font-mono font-bold uppercase transition-colors ${
                      urgency === lvl
                        ? lvl === 'critical'
                          ? 'bg-[#B92F45] text-white'
                          : lvl === 'urgent'
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#3B6B58] text-white'
                        : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#525E5C] dark:text-[#9BA6A3] border border-[#E2DDD5] dark:border-[#232B33]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Hospital Location &amp; Ward Details
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={hospitalLocation}
                onChange={(e) => setHospitalLocation(e.target.value)}
                placeholder="e.g. SZMC Hospital, Surgery Ward 2, Bed 12"
                className={`${inputClass} pl-9 pr-3`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Required Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={requiredDate}
                  onChange={(e) => setRequiredDate(e.target.value)}
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Required Time / Window
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={requiredTime}
                  onChange={(e) => setRequiredTime(e.target.value)}
                  placeholder="e.g. Within 2 hours, Today 4:00 PM"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Attendant / Requester Name <span className="text-[#B92F45]">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Dr. Mahmud / Patient's Brother"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
                Contact Phone Number <span className="text-[#B92F45]">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Medical Details &amp; Patient Condition
            </label>
            <textarea
              rows={2}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="e.g. Pre-operative cross-match ready, Cesarean section emergency, Thalassemia transfusion..."
              className="w-full p-3 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs placeholder-[#525E5C] dark:placeholder-[#9BA6A3] focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/25 flex items-start gap-2.5 text-[11px] text-[#641626] dark:text-[#FAD7DD]">
            <AlertTriangle className="w-4 h-4 text-[#B92F45] dark:text-[#F87171] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Critical alerts notify compatible donors immediately; standard requests are triaged by the Sondhani SZMC Desk. Only genuine medical requirements are accepted.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[40px] px-6 py-2 rounded-xl bg-[#B92F45] hover:bg-[#9E2438] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Droplet className="w-4 h-4 fill-white" />}
              <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
