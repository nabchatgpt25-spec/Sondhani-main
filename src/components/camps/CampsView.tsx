import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Tent,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  QrCode,
  X,
  Droplet,
  Copy,
  Check,
} from 'lucide-react';
import { DonationCamp, Donor } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface CampsViewProps {
  camps: DonationCamp[];
  currentDonor?: Donor | null;
  onToggleRegister: (campId: string) => void;
}

export const CampsView: React.FC<CampsViewProps> = ({
  camps,
  currentDonor,
  onToggleRegister,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming' | 'completed'>('all');
  const [passCamp, setPassCamp] = useState<DonationCamp | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [passCopied, setPassCopied] = useState(false);

  useModalScrollLock(Boolean(passCamp));

  const counts = useMemo(() => {
    return {
      all: camps.length,
      live: camps.filter((c) => c.status === 'live').length,
      upcoming: camps.filter((c) => c.status === 'upcoming').length,
      completed: camps.filter((c) => c.status === 'completed').length,
    };
  }, [camps]);

  const filteredCamps = useMemo(() => {
    const order: Record<DonationCamp['status'], number> = { live: 3, upcoming: 2, completed: 1 };
    return camps
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .sort((a, b) => order[b.status] - order[a.status]);
  }, [camps, statusFilter]);

  useEffect(() => {
    setPassCopied(false);
    if (!passCamp || !currentDonor) {
      setQrDataUrl('');
      return;
    }
    const payload = `SONDHANI-SZMC-CAMP|${passCamp.id}|${currentDonor.id}|${currentDonor.bloodGroup}`;
    QRCode.toDataURL(payload, {
      width: 180,
      margin: 1,
      color: { dark: '#202A29', light: '#FFFFFF' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [passCamp, currentDonor]);

  useEffect(() => {
    if (!passCamp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPassCamp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [passCamp]);

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DDD5] dark:border-[#232B33] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] uppercase tracking-wider mb-1">
            <Tent className="w-4 h-4" />
            <span>Shaheed Ziaur Rahman Medical College Campus Drives</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202A29] dark:text-[#F4F2ED]">
            Sondhani Donation Camps
          </h1>
          <p className="text-xs sm:text-sm text-[#525E5C] dark:text-[#9BA6A3] mt-1 max-w-2xl">
            Join voluntary blood donation camps hosted at Shaheed Ziaur Rahman Medical College and Bogura districts.
            Pre-register for paperless QR check-in, hemoglobin screening, and verified donor credits.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#161D24] border border-[#E2DDD5] dark:border-[#232B33] self-start md:self-auto shrink-0 overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: 'All', count: counts.all },
              { id: 'live', label: 'Live', count: counts.live },
              { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
              { id: 'completed', label: 'Past', count: counts.completed },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`btn-tactile px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap tabular-nums transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#761D32] text-white shadow-sm'
                  : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Camps List */}
      {filteredCamps.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-12 text-center max-w-lg mx-auto space-y-2.5">
          <Tent className="w-10 h-10 text-[#525E5C] dark:text-[#9BA6A3] mx-auto" />
          <h3 className="font-semibold text-[#202A29] dark:text-[#F4F2ED] text-sm">
            No Camps in This Category
          </h3>
          <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
            Check another status tab or watch the Notice Board for upcoming SZMC blood drives.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredCamps.map((camp) => {
            const isLive = camp.status === 'live';
            const isUpcoming = camp.status === 'upcoming';
            const isCompleted = camp.status === 'completed';

            return (
              <div
                key={camp.id}
                className={`rounded-2xl border p-6 sm:p-7 transition-all duration-200 shadow-sm ${
                  isLive
                    ? 'bg-[#FFFFFF] dark:bg-[#12171E] border-[#B92F45]/60 ring-1 ring-[#B92F45]/25'
                    : 'bg-[#FFFFFF] dark:bg-[#12171E] border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/40'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                          isLive
                            ? 'bg-[#B92F45] text-white'
                            : isUpcoming
                            ? 'bg-[#FEF7E6] dark:bg-amber-950/40 text-[#92621A] dark:text-amber-300 border border-[#E5C98B] dark:border-amber-700/40'
                            : 'bg-[#EFECE5] dark:bg-[#192029] text-[#525E5C] dark:text-[#9BA6A3]'
                        }`}
                      >
                        {camp.status}
                      </span>
                      <span className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                        • Organized by {camp.organizer}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                      {camp.name}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {camp.isRegistered && currentDonor && !isCompleted && (
                      <button
                        type="button"
                        onClick={() => setPassCamp(camp)}
                        className="btn-tactile px-4 py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] hover:bg-[#EFECE5] dark:hover:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] font-semibold text-xs flex items-center gap-1.5"
                      >
                        <QrCode className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
                        <span>Check-In Pass</span>
                      </button>
                    )}

                    <button
                      onClick={() => onToggleRegister(camp.id)}
                      disabled={isCompleted}
                      className={`btn-tactile px-5 py-2.5 rounded-xl font-semibold text-xs shrink-0 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                        camp.isRegistered
                          ? 'bg-[#EAF3EF] dark:bg-[#142921] text-[#234036] dark:text-[#A3D1BD] border border-[#8CA69A]/60'
                          : isLive
                          ? 'bg-[#B92F45] hover:bg-[#9C2336] text-white shadow-sm'
                          : 'bg-[#761D32] hover:bg-[#5E1628] text-white shadow-sm'
                      }`}
                    >
                      {camp.isRegistered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />
                          <span>Registered</span>
                        </>
                      ) : isCompleted ? (
                        <span>Camp Completed</span>
                      ) : (
                        <span>Register for Camp</span>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#525E5C] dark:text-[#B5BEBB] leading-relaxed mb-6 max-w-3xl">
                  {camp.description}
                </p>

                {/* Camp Meta Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2DDD5] dark:border-[#232B33] text-xs text-[#202A29] dark:text-[#E2E6E4]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] shrink-0" />
                    <span>
                      <strong className="font-semibold">Date:</strong> {camp.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] shrink-0" />
                    <span>
                      <strong className="font-semibold">Time:</strong> {camp.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] shrink-0" />
                    <span className="truncate">
                      <strong className="font-semibold">Location:</strong> {camp.location}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                  <Users className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
                  <span>
                    <strong className="text-[#202A29] dark:text-[#F4F2ED]">{camp.registeredDonorsCount}</strong> donors registered for this camp
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Digital Camp Check-In QR Pass Modal */}
      {passCamp && currentDonor && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setPassCamp(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="SZMC Camp Check-In Pass"
        >
          <div className="relative w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#761D32]/35 p-6 shadow-2xl space-y-5 text-center animate-scale-up">
            <button
              onClick={() => setPassCamp(null)}
              className="btn-tactile absolute top-4 right-4 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
              aria-label="Close check-in pass"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#761D32]/10 dark:bg-[#761D32]/30 border border-[#761D32]/25 text-[10px] font-bold uppercase tracking-wider text-[#761D32] dark:text-[#F4A5B5]">
                <Droplet className="w-3 h-3 fill-current" />
                <span>SZMC Camp Check-In Pass</span>
              </span>
              <h3 className="font-display text-lg font-semibold text-[#202A29] dark:text-[#F4F2ED] leading-snug pt-1">
                {passCamp.name}
              </h3>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                {passCamp.date} • {passCamp.location}
              </p>
            </div>

            <div className="mx-auto w-fit p-3 rounded-xl bg-white shadow-sm border border-[#E2DDD5]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Camp Check-In QR for ${currentDonor.fullName}`}
                  className="w-40 h-40 rounded-lg"
                />
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-[#202A29]">
                  <QrCode className="w-16 h-16" />
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] p-3.5 text-left space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#202A29] dark:text-[#F4F2ED] truncate">
                  {currentDonor.fullName}
                </span>
                <span className="font-mono px-2 py-0.5 rounded-md bg-[#761D32] text-white font-bold text-[11px] shrink-0">
                  {currentDonor.bloodGroup}
                </span>
              </div>
              <p className="text-[#525E5C] dark:text-[#9BA6A3]">{currentDonor.batch}</p>
              <div className="pt-1.5 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-between gap-2">
                <p className="text-[10px] font-mono text-[#525E5C] dark:text-[#9BA6A3] truncate">
                  PASS ID: {passCamp.id.toUpperCase()} · {currentDonor.id.toUpperCase()}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const payload = `SONDHANI-SZMC-CAMP|${passCamp.id}|${currentDonor.id}|${currentDonor.bloodGroup}`;
                    navigator.clipboard
                      ?.writeText(payload)
                      .then(() => {
                        setPassCopied(true);
                        setTimeout(() => setPassCopied(false), 2000);
                      })
                      .catch(() => {});
                  }}
                  className="btn-tactile px-2 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#12171E] hover:bg-[#EFECE5] dark:hover:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[10px] font-semibold text-[#202A29] dark:text-[#F4F2ED] flex items-center gap-1 shrink-0"
                >
                  {passCopied ? (
                    <>
                      <Check className="w-3 h-3 text-[#234036] dark:text-[#A3D1BD]" />
                      <span className="text-[#234036] dark:text-[#A3D1BD]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#525E5C] dark:text-[#9BA6A3]" />
                      <span>Copy Pass</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
              Present this QR pass or copy the pass code at the Sondhani registration desk for hemoglobin screening and donation credit logging.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
