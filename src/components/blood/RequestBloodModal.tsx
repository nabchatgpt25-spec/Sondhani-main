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

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-xl my-8 rounded-3xl bg-[#0C101A] border border-white/15 p-6 sm:p-8 shadow-2xl shadow-red-950/40 animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Close request modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-700/30 border border-red-400/40">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Emergency Blood Request</h2>
            <p className="text-xs text-neutral-400">Shaheed Ziaur Rahman Medical College (SZMC), Bogura</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
              Required Blood Group <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setBloodGroup(bg)}
                  className={`py-2 rounded-xl text-xs font-black transition-all ${
                    bloodGroup === bg
                      ? 'bg-red-600 text-white ring-2 ring-red-400 shadow-md shadow-red-700/40'
                      : 'bg-neutral-900 text-neutral-300 border border-white/10 hover:border-white/25'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Units (Bags) Required
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setUnitsRequired(num)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      unitsRequired === num
                        ? 'bg-white text-neutral-950 shadow-md'
                        : 'bg-neutral-900 text-neutral-300 border border-white/10'
                    }`}
                  >
                    {num} {num === 1 ? 'Unit' : 'Units'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['normal', 'urgent', 'critical'] as UrgencyLevel[]).map((lvl) => (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setUrgency(lvl)}
                    className={`py-2 rounded-xl text-[11px] font-bold uppercase transition-all ${
                      urgency === lvl
                        ? lvl === 'critical'
                          ? 'bg-red-600 text-white ring-2 ring-red-400 shadow-md shadow-red-700/40'
                          : lvl === 'urgent'
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-600 text-white'
                        : 'bg-neutral-900 text-neutral-400 border border-white/10'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Hospital Location & Ward Details
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={hospitalLocation}
                onChange={(e) => setHospitalLocation(e.target.value)}
                placeholder="e.g. SZMC Hospital, Surgery Ward 2, Bed 12"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Required Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={requiredDate}
                  onChange={(e) => setRequiredDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Required Time / Window
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={requiredTime}
                  onChange={(e) => setRequiredTime(e.target.value)}
                  placeholder="e.g. Within 2 hours, Today 4:00 PM"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Attendant / Requester Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Dr. Mahmud / Patient's Brother"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
                Contact Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Medical Details & Patient Condition
            </label>
            <textarea
              rows={2}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="e.g. Pre-operative cross-match ready, Cesarean section emergency, Thalassemia transfusion..."
              className="w-full p-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/30 flex items-start gap-2.5 text-[11px] text-neutral-300">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p>
              Critical alerts notify compatible donors immediately; standard requests are triaged by the Sondhani SZMC Desk. Only genuine medical requirements are accepted.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-red-700/30 flex items-center gap-2"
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
