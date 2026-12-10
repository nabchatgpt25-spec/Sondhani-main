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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0B0F18] border border-emerald-500/40 p-6 sm:p-8 shadow-2xl shadow-emerald-950/30 animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          aria-label="Close certificate verifier"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>PUBLIC CERTIFICATE VERIFIER</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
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
              className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
            />
            <Search className="w-4 h-4 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold shrink-0"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-neutral-300">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Verifying against Sondhani SZMC archive...</span>
          </div>
        ) : verifiedCert ? (
          <div className="rounded-2xl bg-neutral-900/80 border border-white/10 p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-neutral-400">Certificate Status</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 font-bold border border-emerald-800/50 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GENUINE &amp; AUTHENTIC</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Certificate ID:</span>
              <span className="font-mono font-bold text-white">{verifiedCert.id}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Honoree Donor:</span>
              <span className="font-bold text-white text-sm">{verifiedCert.donorName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Achievement Milestone:</span>
              <span className="font-bold text-amber-400">{verifiedCert.achievementName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Verified Blood Donations:</span>
              <span className="font-bold text-red-400">{verifiedCert.verifiedDonationCount} Units</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Date of Official Issuance:</span>
              <span className="font-medium text-white">{verifiedCert.issueDate}</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 gap-2">
              <span className="text-neutral-400 shrink-0">Authority:</span>
              <span className="font-semibold text-neutral-300 text-right">{institution}</span>
            </div>
          </div>
        ) : notFoundMsg ? (
          <div className="p-6 rounded-2xl bg-red-950/30 border border-red-800/40 text-center space-y-2">
            <AlertTriangle className="w-6 h-6 text-red-400 mx-auto" />
            <p className="text-xs text-red-300">{notFoundMsg}</p>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-neutral-900/60 border border-white/10 text-center space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mx-auto" />
            <p className="text-xs text-neutral-300">
              Enter a Sondhani SZMC Certificate ID above to verify its authenticity in real time.
            </p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
