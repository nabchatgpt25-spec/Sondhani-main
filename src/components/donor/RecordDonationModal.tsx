import React, { useEffect, useState } from 'react';
import { X, Droplet, Calendar, MapPin, Info, Loader2, AlertCircle, Upload, FileCheck2 } from 'lucide-react';
import { BloodGroup, DonationRecord } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { uploadMediaFile } from '../../utils/uploadImage';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface RecordDonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDonorId: string;
  currentDonationCount: number;
  donorBloodGroup: BloodGroup;
  accessToken?: string | null;
  onSubmit: (
    donation: Omit<DonationRecord, 'id' | 'status' | 'verifiedBy' | 'verifiedDate'>
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const RecordDonationModal: React.FC<RecordDonationModalProps> = ({
  isOpen,
  onClose,
  currentDonorId,
  currentDonationCount,
  donorBloodGroup,
  accessToken,
  onSubmit,
}) => {
  useModalScrollLock(isOpen);

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('SZMC Blood Center, 1st Floor Hospital Building');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(donorBloodGroup);
  const [notes, setNotes] = useState('Voluntary donation at SZMC Blood Center for emergency patient.');
  const [proofUrl, setProofUrl] = useState<string | undefined>(undefined);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBloodGroup(donorBloodGroup);
      setDate(new Date().toISOString().split('T')[0]);
      setProofUrl(undefined);
      setUploadingProof(false);
      setError(null);
      setLoading(false);
    }
  }, [isOpen, donorBloodGroup]);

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
    setLoading(true);
    const res = await onSubmit({
      donorId: currentDonorId,
      donationNumber: currentDonationCount + 1,
      date,
      location: location.trim(),
      bloodGroup,
      verificationNotes: notes.trim(),
      proofUrl,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Unable to submit donation.');
      return;
    }
    onClose();
  };

  const inputClass =
    'w-full min-h-[44px] py-2.5 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_-2px_rgba(121,26,53,0.05)] text-[#171E26] dark:text-white text-[13px] font-medium focus:outline-none focus:border-[#C81931]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Record Blood Donation"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-lg my-auto overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,rgba(255,255,255,0.9),rgba(255,244,247,0.78))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.9),rgba(14,18,24,0.84))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/95 dark:border-white/15 p-5 sm:p-7 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.34),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] max-h-[92vh] overflow-y-auto animate-scale-up">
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
          aria-label="Close record donation modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55),inset_0_1px_1px_rgba(255,255,255,0.45)]">
            <Droplet className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#171E26] dark:text-white leading-tight">
              Record Blood Donation
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] mt-0.5">
              Submit your donation for official Sondhani SZMC verification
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
          <div className="p-3.5 rounded-2xl bg-[#ECF7F2]/75 dark:bg-[#132920]/65 backdrop-blur-md border border-[#8CA69A]/45 dark:border-[#8CA69A]/25 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1E4033] dark:text-[#A3D1BD]">Next Sequential Donation</span>
            <span className="font-mono font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white text-xs tabular-nums shadow-xs">
              #{currentDonationCount + 1}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                Date of Donation
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`${inputClass} pl-10 pr-3.5`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
                Blood Group Donated
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className={`${inputClass} px-3.5`}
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
            <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
              Donation Facility / Location (SZMC)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. SZMC Blood Bank, OT Room, or Camp"
                className={`${inputClass} pl-10 pr-3.5`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171E26] dark:text-white mb-1.5">
              Details / Attendant or Patient Name
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Transfused for patient in CCU Bed 4"
              className="w-full p-3.5 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 text-[#171E26] dark:text-white text-[13px] font-medium focus:outline-none focus:border-[#C81931]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-md border border-white/90 dark:border-white/12 text-xs">
            <div className="flex items-center gap-2 text-[#171E26] dark:text-white font-medium">
              {proofUrl ? (
                <FileCheck2 className="w-4 h-4 text-[#1E4033] dark:text-[#A3D1BD] shrink-0" />
              ) : (
                <Upload className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] shrink-0" />
              )}
              <span>
                {proofUrl ? 'Blood bank slip attached (private)' : 'Blood Bank Slip / Proof (Optional)'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {proofUrl && (
                <button
                  type="button"
                  onClick={() => setProofUrl(undefined)}
                  className="text-[11px] font-semibold text-[#4B5563] hover:text-[#C81931]"
                >
                  Remove
                </button>
              )}
              <label className="cursor-pointer px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white dark:bg-white/10 border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white font-semibold text-[11px] shadow-xs">
                {uploadingProof ? 'Uploading...' : proofUrl ? 'Replace' : 'Upload File'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="hidden"
                  disabled={uploadingProof}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setError(null);
                    setUploadingProof(true);
                    try {
                      const uploaded = await uploadMediaFile(file, 'donation_proof', accessToken);
                      setProofUrl(uploaded.url);
                    } catch (err: any) {
                      setError(err?.message || 'Unable to upload proof file.');
                    } finally {
                      setUploadingProof(false);
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-white/[0.04] backdrop-blur-md border border-white/85 dark:border-white/10 flex items-start gap-2 text-[11.5px] text-[#4B5563] dark:text-[#9BA6A3]">
            <Info className="w-4 h-4 text-[#C81931] dark:text-[#F4A5B5] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              This entry remains <strong className="text-[#171E26] dark:text-white">Pending Verification</strong> until an authorized Sondhani Admin approves it.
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
              disabled={loading}
              className="btn-tactile min-h-[44px] flex-1 sm:flex-initial px-6 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{loading ? 'Submitting...' : 'Submit for Verification'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
