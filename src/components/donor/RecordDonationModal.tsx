import React, { useEffect, useState } from 'react';
import { X, Droplet, Calendar, MapPin, Info, Loader2, AlertCircle, Upload, FileCheck2 } from 'lucide-react';
import { BloodGroup, DonationRecord } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { uploadMediaFile } from '../../utils/uploadImage';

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
    'w-full py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-lg my-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-xl animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close record donation modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5 mb-6 pr-8">
          <div className="p-3 rounded-xl bg-[#761D32] text-white shrink-0">
            <Droplet className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
              Record Blood Donation
            </h2>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Submit your donation for official Sondhani SZMC verification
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
          <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-between text-xs">
            <span className="text-[#525E5C] dark:text-[#9BA6A3]">Next Sequential Donation</span>
            <span className="font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] text-sm tabular-nums">
              #{currentDonationCount + 1}
            </span>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Date of Donation
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${inputClass} pl-9 pr-3`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Donation Facility / Location (SZMC)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. SZMC Blood Bank, OT Room, or Camp"
                className={`${inputClass} pl-9 pr-3`}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Blood Group Donated
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className={`${inputClass} px-3`}
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mb-1.5">
              Details / Attendant or Patient Name
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Transfused for patient in CCU Bed 4"
              className="w-full p-3 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-xs">
            <div className="flex items-center gap-2 text-[#202A29] dark:text-[#F4F2ED]">
              {proofUrl ? (
                <FileCheck2 className="w-4 h-4 text-[#3B6B58] dark:text-[#A3D1BD] shrink-0" />
              ) : (
                <Upload className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] shrink-0" />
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
                  className="text-[11px] text-[#525E5C] hover:text-[#B92F45]"
                >
                  Remove
                </button>
              )}
              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-[11px]">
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

          <div className="p-3.5 rounded-xl bg-[#EFECE5]/75 dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] flex items-start gap-2 text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
            <Info className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              In accordance with Sondhani governance rules, this entry remains{' '}
              <strong className="text-[#202A29] dark:text-[#F4F2ED]">Pending Verification</strong> until an authorized Sondhani Admin verifies and approves it.
            </p>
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
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{loading ? 'Submitting...' : 'Submit for Verification'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
