import React, { useCallback, useEffect, useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Search, Loader2, AlertTriangle } from 'lucide-react';
import { Certificate } from '../../types';

interface VerifyCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificateId: string;
  certificates: Certificate[];
}

export const VerifyCertificateModal: React.FC<VerifyCertificateModalProps> = ({
  isOpen,
  onClose,
  certificateId,
  certificates,
}) => {
  const [searchId, setSearchId] = useState(certificateId || 'SDN-CERT-2026-000142');
  const [verifiedCert, setVerifiedCert] = useState<Certificate | null>(null);
  const [institution, setInstitution] = useState<string>(
    'Sondhani — Shaheed Ziaur Rahman Medical College (SZMC), Bogura'
  );
  const [loading, setLoading] = useState(false);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);

  const runVerification = useCallback(
    async (targetId: string) => {
      const cleanId = targetId.trim();
      if (!cleanId) {
        setVerifiedCert(null);
        setNotFoundMsg('Please enter a Certificate ID.');
        return;
      }

      setLoading(true);
      setNotFoundMsg(null);
      try {
        const res = await fetch(`/api/certificates/${encodeURIComponent(cleanId)}/verify`);
        if (res.ok) {
          const data = await res.json();
          if (data?.verified && data?.certificate) {
            setVerifiedCert(data.certificate);
            if (data.institution) setInstitution(data.institution);
            setLoading(false);
            return;
          }
        }
        if (res.status === 404) {
          const err = await res.json().catch(() => ({}));
          setVerifiedCert(null);
          setNotFoundMsg(
            err?.error || `No matching certificate found in the SZMC archive for ID "${cleanId}".`
          );
          setLoading(false);
          return;
        }
      } catch {
        // Fallback to preloaded archive if offline
      }

      const localMatch = certificates.find((c) => c.id.toLowerCase() === cleanId.toLowerCase()) || null;
      setVerifiedCert(localMatch);
      if (!localMatch) {
        setNotFoundMsg(`No matching certificate found in the SZMC archive for ID "${cleanId}".`);
      }
      setLoading(false);
    },
    [certificates]
  );

  useEffect(() => {
    if (isOpen) {
      const target = (certificateId || '').trim();
      setSearchId(target);
      setNotFoundMsg(null);
      if (target) {
        runVerification(target);
      } else {
        setVerifiedCert(null);
        setLoading(false);
      }
    }
  }, [isOpen, certificateId, runVerification]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(searchId);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-xl animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close certificate verifier"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5 mb-6 pr-8">
          <div className="p-3 rounded-xl bg-[#8CA69A]/20 text-[#234036] dark:text-[#A3D1BD]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#234036] dark:text-[#A3D1BD] uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Public Certificate Verifier</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
              Sondhani SZMC Verification
            </h2>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="mb-6 flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Certificate ID e.g. SDN-CERT-2026-000142"
              className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-mono text-xs focus:outline-none focus:border-[#3B6B58]"
            />
            <Search className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3B6B58] hover:bg-[#2F5747] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#525E5C] dark:text-[#9BA6A3]">
            <Loader2 className="w-4 h-4 animate-spin text-[#3B6B58]" />
            <span>Verifying against Sondhani SZMC archive...</span>
          </div>
        ) : verifiedCert ? (
          <div className="rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] p-5 space-y-3.5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DDD5] dark:border-[#232B33]">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Certificate Status</span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-[#234036] dark:text-[#A3D1BD]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GENUINE &amp; AUTHENTIC</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Certificate ID</span>
              <span className="font-mono font-bold text-[#202A29] dark:text-[#F4F2ED]">{verifiedCert.id}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Honoree Donor</span>
              <span className="font-display font-bold text-[#202A29] dark:text-[#F4F2ED] text-sm">
                {verifiedCert.donorName}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Achievement Milestone</span>
              <span className="font-semibold text-[#92621A] dark:text-[#FBBF24]">
                {verifiedCert.achievementName}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Verified Blood Donations</span>
              <span className="font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] tabular-nums">
                {verifiedCert.verifiedDonationCount} Units
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#525E5C] dark:text-[#9BA6A3]">Date of Official Issuance</span>
              <span className="font-mono font-medium text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {verifiedCert.issueDate}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2DDD5] dark:border-[#232B33] gap-2">
              <span className="text-[#525E5C] dark:text-[#9BA6A3] shrink-0">Authority</span>
              <span className="font-medium text-[#202A29] dark:text-[#F4F2ED] text-right">{institution}</span>
            </div>
          </div>
        ) : notFoundMsg ? (
          <div className="p-6 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-center space-y-2">
            <AlertTriangle className="w-6 h-6 text-[#B92F45] dark:text-[#F87171] mx-auto" />
            <p className="text-xs text-[#641626] dark:text-[#FAD7DD]">{notFoundMsg}</p>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-center space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#3B6B58] dark:text-[#A3D1BD] mx-auto" />
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Enter a Sondhani SZMC Certificate ID above to verify its authenticity in real time.
            </p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
