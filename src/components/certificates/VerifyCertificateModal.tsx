import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Search } from 'lucide-react';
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

  useEffect(() => {
    if (certificateId) {
      setSearchId(certificateId);
    }
  }, [certificateId]);

  if (!isOpen) return null;

  const foundCert = certificates.find(
    (c) => c.id.toLowerCase() === searchId.trim().toLowerCase()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0B0F18] border border-emerald-500/40 p-6 sm:p-8 shadow-2xl shadow-emerald-950/30 animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>OFFICIALLY VERIFIED CERTIFICATE</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Sondhani SZMC Verification
            </h2>
          </div>
        </div>

        {/* Search input for any other certificate */}
        <div className="mb-6 relative">
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Enter Certificate ID e.g. SDN-CERT-2026-000142"
            className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
          />
          <Search className="w-4 h-4 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Verified details card */}
        {foundCert ? (
          <div className="rounded-2xl bg-neutral-900/80 border border-white/10 p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-neutral-400">Certificate Status</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 font-bold border border-emerald-800/50 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>GENUINE & AUTHENTIC</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Certificate ID:</span>
              <span className="font-mono font-bold text-white">{foundCert.id}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Honoree Donor:</span>
              <span className="font-bold text-white text-sm">{foundCert.donorName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Achievement Milestone:</span>
              <span className="font-bold text-amber-400">{foundCert.achievementName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Verified Blood Donations:</span>
              <span className="font-bold text-red-400">{foundCert.verifiedDonationCount} Units</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Date of Official Issuance:</span>
              <span className="font-medium text-white">{foundCert.issueDate}</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-neutral-400">Institutional Authority:</span>
              <span className="font-semibold text-neutral-300">
                Sondhani — Shaheed Ziaur Rahman Medical College (SZMC), Bogura
              </span>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-red-950/30 border border-red-800/40 text-center">
            <p className="text-xs text-red-300">
              No matching certificate found in the SZMC archive for ID "{searchId}".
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
