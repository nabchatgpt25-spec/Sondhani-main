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
      role="dialog"
      aria-modal="true"
      aria-label="Sondhani SZMC Verification"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-[28px] p-[2px] animate-scale-up">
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
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close certificate verifier"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative flex items-center gap-3.5 mb-5 pr-10">
          <div className="w-11 h-11 rounded-full bg-[#ECF7F2]/90 dark:bg-[#132920] border border-[#8CA69A]/45 text-[#1E4033] dark:text-[#A3D1BD] flex items-center justify-center shrink-0 shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E4033] dark:text-[#A3D1BD] uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Public Certificate Verifier</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white leading-tight">
              Sondhani SZMC Verification
            </h2>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative mb-5 flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Certificate ID e.g. SDN-CERT-2026-000142"
              className="w-full min-h-[44px] pl-4 pr-10 py-2.5 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] text-[#171E26] dark:text-white font-mono text-xs focus:outline-none focus:border-[#C81931]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all"
            />
            <Search className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-tactile min-h-[44px] px-5 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 disabled:opacity-60 text-white text-xs font-semibold shrink-0 shadow-[0_10px_22px_-6px_rgba(185,28,44,0.52),inset_0_1px_1px_rgba(255,255,255,0.45)] transition-all"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#4B5563] dark:text-[#9BA6A3]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C81931]" />
            <span>Verifying against Sondhani SZMC archive...</span>
          </div>
        ) : verifiedCert ? (
          <div className="relative rounded-2xl bg-[#ECF7F2]/75 dark:bg-[#132920]/65 backdrop-blur-md border border-[#8CA69A]/45 dark:border-[#8CA69A]/25 p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#8CA69A]/25">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Certificate Status</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/10 font-mono font-bold text-[#1E4033] dark:text-[#A3D1BD]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GENUINE &amp; AUTHENTIC</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Certificate ID</span>
              <span className="font-mono font-bold text-[#171E26] dark:text-white">{verifiedCert.id}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Honoree Donor</span>
              <span className="font-display font-bold text-[#171E26] dark:text-white text-sm">
                {verifiedCert.donorName}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Achievement Milestone</span>
              <span className="font-semibold text-[#92621A] dark:text-[#FBBF24]">
                {verifiedCert.achievementName}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Verified Blood Donations</span>
              <span className="font-mono font-bold text-[#C81931] dark:text-[#F4A5B5] tabular-nums">
                {verifiedCert.verifiedDonationCount} Units
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#3E524B] dark:text-[#9BA6A3]">Date of Official Issuance</span>
              <span className="font-mono font-medium text-[#171E26] dark:text-white tabular-nums">
                {verifiedCert.issueDate}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#8CA69A]/25 gap-2">
              <span className="text-[#3E524B] dark:text-[#9BA6A3] shrink-0">Authority</span>
              <span className="font-medium text-[#171E26] dark:text-white text-right">{institution}</span>
            </div>
          </div>
        ) : notFoundMsg ? (
          <div className="p-6 rounded-2xl bg-[#FDF2F4]/90 dark:bg-[#2A1218]/90 backdrop-blur-md border border-[#B92F45]/35 text-center space-y-2">
            <AlertTriangle className="w-6 h-6 text-[#C81931] dark:text-[#F87171] mx-auto" />
            <p className="text-xs text-[#641626] dark:text-[#FAD7DD]">{notFoundMsg}</p>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#ECF7F2]/75 dark:bg-[#132920]/65 backdrop-blur-md border border-[#8CA69A]/45 dark:border-[#8CA69A]/25 text-center space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#1E4033] dark:text-[#A3D1BD] mx-auto" />
            <p className="text-xs text-[#3E524B] dark:text-[#9BA6A3]">
              Enter a Sondhani SZMC Certificate ID above to verify its authenticity in real time.
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile min-h-[44px] px-6 py-2 rounded-full bg-white/75 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white text-xs font-semibold shadow-xs transition-all"
          >
            Close
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};
