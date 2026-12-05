import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Share2, 
  CheckCircle2, 
  ShieldCheck, 
  QrCode, 
  Award, 
  Copy, 
  Check, 
  ExternalLink,
  Droplet
} from 'lucide-react';
import { Certificate } from '../../types';

interface CertificateViewProps {
  certificate: Certificate | null;
  onClose: () => void;
  onOpenVerify: (certId: string) => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  certificate,
  onClose,
  onOpenVerify,
}) => {
  const [copied, setCopied] = useState(false);

  if (!certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const url = `${window.location.origin}/verify-certificate/${certificate.id}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl my-auto rounded-3xl bg-[#090C12] border border-white/20 p-4 sm:p-8 shadow-2xl space-y-6">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-950/60 text-purple-400 border border-purple-800/40">
              <Award className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-neutral-300">
              {certificate.id}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share Link'}</span>
            </button>

            <button
              onClick={() => onOpenVerify(certificate.id)}
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-xs font-semibold flex items-center gap-1.5 border border-purple-700/50 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verify Online</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE CERTIFICATE CANVAS */}
        <div 
          id="printable-certificate"
          className="relative bg-gradient-to-b from-[#FAF8F5] to-[#F3EDE2] text-[#1A1815] p-6 sm:p-12 rounded-2xl border-8 border double border-[#7A1F29] shadow-2xl overflow-hidden select-none"
        >
          {/* Ornate corner borders */}
          <div className="absolute top-2 left-2 w-12 h-12 border-t-2 border-l-2 border-[#7A1F29]" />
          <div className="absolute top-2 right-2 w-12 h-12 border-t-2 border-r-2 border-[#7A1F29]" />
          <div className="absolute bottom-2 left-2 w-12 h-12 border-b-2 border-l-2 border-[#7A1F29]" />
          <div className="absolute bottom-2 right-2 w-12 h-12 border-b-2 border-r-2 border-[#7A1F29]" />

          {/* Watermark Emblem */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
            <Droplet className="w-96 h-96 fill-[#7A1F29] text-[#7A1F29]" />
          </div>

          <div className="relative text-center space-y-4 sm:space-y-6">
            {/* Header / Institutional Branding */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-full bg-[#991B1B] text-white flex items-center justify-center shadow-md">
                  <Droplet className="w-6 h-6 fill-white" />
                </div>
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-black tracking-widest text-[#7A1F29] uppercase">
                SONDHANI
              </h2>
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#4A3B32] uppercase">
                Shaheed Ziaur Rahman Medical College (SZMC) Unit, Bogura
              </p>
              <div className="w-24 h-0.5 bg-[#991B1B] mx-auto my-2" />
            </div>

            {/* Certificate Title */}
            <div>
              <h3 className="text-2xl sm:text-4xl font-serif font-extrabold tracking-wider text-[#261E1A] uppercase">
                CERTIFICATE OF HONOUR
              </h3>
              <p className="text-xs sm:text-sm italic text-[#6B5E52] mt-1 font-serif">
                This prestigious recognition is presented to
              </p>
            </div>

            {/* Recipient Name */}
            <div className="py-2">
              <div className="text-2xl sm:text-4xl font-serif font-black text-[#881337] tracking-wide border-b-2 border-[#7A1F29]/40 pb-2 inline-block px-8">
                {certificate.donorName}
              </div>
            </div>

            {/* Citation Statement */}
            <div className="max-w-xl mx-auto text-xs sm:text-sm text-[#3E342F] leading-relaxed font-serif">
              In profound appreciation of exemplary humanitarian dedication in completing
              <br />
              <strong className="text-[#881337] font-bold text-base">
                {certificate.verifiedDonationCount} VERIFIED VOLUNTARY BLOOD DONATIONS
              </strong>
              <br />
              awarding the prestigious distinction of
            </div>

            {/* Achievement Tier Badge */}
            <div className="inline-block px-6 py-2 rounded-full bg-[#881337] text-white font-serif font-black text-sm sm:text-base tracking-widest uppercase shadow-md">
              {certificate.achievementName}
            </div>

            {/* Details & Signatures Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 sm:pt-10 border-t border-[#7A1F29]/20 items-end text-left">
              {/* Left: Date & Serial */}
              <div className="space-y-1 text-xs text-[#52453D] font-mono">
                <p><strong>Issue Date:</strong> {certificate.issueDate}</p>
                <p><strong>Certificate ID:</strong> {certificate.id}</p>
                <p className="text-[10px] text-[#786C64]">Status: Verified Official Record</p>
              </div>

              {/* Center: QR Code & Verification */}
              <div className="flex flex-col items-center justify-center text-center">
                <div 
                  onClick={() => onOpenVerify(certificate.id)}
                  className="p-2 rounded-xl bg-white border border-[#7A1F29]/30 shadow-md cursor-pointer hover:scale-105 transition-transform"
                  title="Click to verify online"
                >
                  <div className="w-16 h-16 bg-neutral-900 text-white rounded-lg p-1.5 flex flex-col items-center justify-center">
                    <QrCode className="w-10 h-10 text-white" />
                    <span className="text-[7px] font-mono text-neutral-300 mt-0.5">SCAN TO VERIFY</span>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-[#7A1F29] font-bold mt-1">
                  sondhani-szmc.edu.bd
                </span>
              </div>

              {/* Right: Signature */}
              <div className="text-right space-y-1">
                <div className="font-serif italic font-bold text-base text-[#1E1B18] tracking-wider font-signature">
                  Dr. M. Rahman / GS
                </div>
                <div className="w-32 ml-auto h-0.5 bg-[#4A3B32]/40" />
                <p className="text-[10px] font-bold text-[#4A3B32] uppercase">
                  Authorized Signatures
                </p>
                <p className="text-[9px] text-[#786C64]">
                  President & General Secretary, Sondhani SZMC
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-xs text-center text-neutral-400">
          This verifiable certificate is permanently indexed in the Sondhani SZMC records archive.
        </p>
      </div>
    </div>
  );
};
