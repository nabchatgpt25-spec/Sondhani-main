import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Printer,
  ShieldCheck,
  QrCode,
  Award,
  Copy,
  Check,
  Droplet,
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
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!certificate) {
      setQrDataUrl('');
      return;
    }
    const verifyUrl = `${window.location.origin}/?cert=${encodeURIComponent(certificate.id)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 140,
      margin: 1,
      color: { dark: '#111827', light: '#FFFFFF' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [certificate?.id]);

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    const url = `${window.location.origin}/?cert=${encodeURIComponent(certificate.id)}`;
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-4xl my-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-4 sm:p-8 shadow-xl space-y-6 animate-scale-up">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD5] dark:border-[#232B33] pb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#761D32]/10 text-[#761D32] dark:text-[#F4A5B5]">
              <Award className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-[#202A29] dark:text-[#F4F2ED]">
              {certificate.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold flex items-center gap-1.5 border border-[#E2DDD5] dark:border-[#232B33]"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold flex items-center gap-1.5 border border-[#E2DDD5] dark:border-[#232B33]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#3B6B58]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenVerify(certificate.id)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verify Online</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
              aria-label="Close certificate"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE CERTIFICATE CANVAS */}
        <div
          id="printable-certificate"
          className="relative bg-gradient-to-b from-[#FAF8F5] to-[#F3EDE2] text-[#1A1815] p-6 sm:p-12 rounded-2xl border-8 border-double border-[#761D32] shadow-lg overflow-hidden select-none"
        >
          <div className="absolute top-2 left-2 w-12 h-12 border-t-2 border-l-2 border-[#761D32]" />
          <div className="absolute top-2 right-2 w-12 h-12 border-t-2 border-r-2 border-[#761D32]" />
          <div className="absolute bottom-2 left-2 w-12 h-12 border-b-2 border-l-2 border-[#761D32]" />
          <div className="absolute bottom-2 right-2 w-12 h-12 border-b-2 border-r-2 border-[#761D32]" />

          <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
            <Droplet className="w-96 h-96 fill-[#761D32] text-[#761D32]" />
          </div>

          <div className="relative text-center space-y-4 sm:space-y-6">
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-full bg-[#761D32] text-white flex items-center justify-center">
                  <Droplet className="w-5 h-5 fill-white" />
                </div>
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-black tracking-widest text-[#761D32] uppercase">
                SONDHANI
              </h2>
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#4A3B32] uppercase">
                Shaheed Ziaur Rahman Medical College (SZMC) Unit, Bogura
              </p>
              <div className="w-24 h-0.5 bg-[#761D32] mx-auto my-2" />
            </div>

            <div>
              <h3 className="text-2xl sm:text-4xl font-serif font-extrabold tracking-wider text-[#202A29] uppercase">
                CERTIFICATE OF HONOUR
              </h3>
              <p className="text-xs sm:text-sm italic text-[#6B5E52] mt-1 font-serif">
                This prestigious recognition is presented to
              </p>
            </div>

            <div className="py-2">
              <div className="text-2xl sm:text-4xl font-serif font-black text-[#761D32] tracking-wide border-b-2 border-[#761D32]/40 pb-2 inline-block px-8">
                {certificate.donorName}
              </div>
            </div>

            <div className="max-w-xl mx-auto text-xs sm:text-sm text-[#3E342F] leading-relaxed font-serif">
              In profound appreciation of exemplary humanitarian dedication in completing
              <br />
              <strong className="text-[#761D32] font-bold text-base">
                {certificate.verifiedDonationCount} VERIFIED VOLUNTARY BLOOD{' '}
                {certificate.verifiedDonationCount === 1 ? 'DONATION' : 'DONATIONS'}
              </strong>
              <br />
              awarding the prestigious distinction of
            </div>

            <div className="inline-block px-6 py-2 rounded-lg bg-[#761D32] text-white font-serif font-bold text-sm sm:text-base tracking-widest uppercase">
              {certificate.achievementName}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 sm:pt-10 border-t border-[#761D32]/20 items-end text-left">
              <div className="space-y-1 text-xs text-[#52453D] font-mono">
                <p>
                  <strong>Issue Date:</strong> {certificate.issueDate}
                </p>
                <p>
                  <strong>Certificate ID:</strong> {certificate.id}
                </p>
                <p className="text-[10px] text-[#786C64]">Status: Verified Official Record</p>
              </div>

              <div className="flex flex-col items-center justify-center text-center">
                <button
                  type="button"
                  onClick={() => onOpenVerify(certificate.id)}
                  className="p-2 rounded-xl bg-white border border-[#761D32]/30 cursor-pointer hover:scale-105 transition-transform"
                  title="Scan or click to verify online"
                >
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Verification for ${certificate.id}`}
                      className="w-16 h-16 rounded"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-neutral-900 text-white rounded-lg p-1.5 flex flex-col items-center justify-center">
                      <QrCode className="w-10 h-10 text-white" />
                      <span className="text-[7px] font-mono text-neutral-300 mt-0.5">SCAN TO VERIFY</span>
                    </div>
                  )}
                </button>
                <span className="text-[9px] font-mono text-[#761D32] font-bold mt-1">
                  Scan QR to Verify
                </span>
              </div>

              <div className="text-right space-y-1">
                <div className="font-serif italic font-bold text-base text-[#1E1B18] tracking-wider font-signature">
                  {certificate.authorizedSigner || 'Dr. M. Rahman / GS'}
                </div>
                <div className="w-32 ml-auto h-0.5 bg-[#4A3B32]/40" />
                <p className="text-[10px] font-bold text-[#4A3B32] uppercase">Authorized Signatures</p>
                <p className="text-[9px] text-[#786C64]">
                  President &amp; General Secretary, Sondhani SZMC
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-center text-[#525E5C] dark:text-[#9BA6A3]">
          This verifiable certificate is permanently indexed in the Sondhani SZMC records archive.
        </p>
      </div>
    </div>
  );
};
