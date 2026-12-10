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

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-white/15 p-6 sm:p-8 shadow-2xl animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-700/30">
            <Droplet className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">Record Blood Donation</h2>
            <p className="text-xs text-neutral-400">
              Submit your donation for official Sondhani SZMC verification
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-neutral-900/60 border border-white/5 flex items-center justify-between text-xs">
            <span className="text-neutral-400">Next Sequential Donation:</span>
            <span className="font-bold text-red-400 text-sm">#{currentDonationCount + 1}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Date of Donation
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Donation Facility / Location (SZMC)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. SZMC Blood Bank, OT Room, or Camp"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Blood Group Donated
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Details / Attendant or Patient Name
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Transfused for patient in CCU Bed 4"
              className="w-full p-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-neutral-950 border border-white/10 text-xs">
            <div className="flex items-center gap-2 text-neutral-300">
              {proofUrl ? (
                <FileCheck2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Upload className="w-4 h-4 text-neutral-400 shrink-0" />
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
                  className="text-[11px] text-neutral-400 hover:text-red-400"
                >
                  Remove
                </button>
              )}
              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-[11px]">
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
                      const uploaded = await uploadMediaFile(file, 'donation_proof');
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

          <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-800/30 flex items-start gap-2 text-[11px] text-neutral-300">
            <Info className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p>
              In accordance with Sondhani governance rules, this entry remains <strong>Pending Verification</strong> until an authorized Sondhani Admin verifies and approves it.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-red-700/30 flex items-center gap-1.5"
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
