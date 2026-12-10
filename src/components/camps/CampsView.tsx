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
      color: { dark: '#0F172A', light: '#FFFFFF' },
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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
            <Tent className="w-4 h-4" />
            <span>Shaheed Ziaur Rahman Medical College Campus Drives</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Sondhani Donation Camps
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
            Join voluntary blood donation camps hosted at Shaheed Ziaur Rahman Medical College and Bogura districts.
            Pre-register for paperless QR check-in, hemoglobin screening, and verified donor credits.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-900 border border-white/10 self-start md:self-auto shrink-0 overflow-x-auto max-w-full">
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
              className={`btn-tactile px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap tabular-nums ${
                statusFilter === tab.id
                  ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Camps List */}
      {filteredCamps.length === 0 ? (
        <div className="rounded-3xl bg-neutral-900/40 border border-white/10 p-12 text-center max-w-lg mx-auto space-y-2">
          <Tent className="w-10 h-10 text-neutral-600 mx-auto" />
          <h3 className="font-bold text-white text-sm">No Camps in This Category</h3>
          <p className="text-xs text-neutral-400">
            Check another status tab or watch the Notice Board for upcoming SZMC blood drives.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCamps.map((camp) => {
            const isLive = camp.status === 'live';
            const isUpcoming = camp.status === 'upcoming';
            const isCompleted = camp.status === 'completed';

            return (
              <div
                key={camp.id}
                className={`rounded-3xl border p-6 sm:p-7 backdrop-blur-xl transition-all duration-200 shadow-xl hover:-translate-y-0.5 ${
                  isLive
                    ? 'bg-gradient-to-br from-red-950/40 via-neutral-900 to-neutral-900 border-red-500/50 ring-1 ring-red-500/30'
                    : 'bg-neutral-900/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          isLive
                            ? 'bg-red-600 text-white animate-pulse'
                            : isUpcoming
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {camp.status}
                      </span>
                      <span className="text-xs text-neutral-400">• Organized by {camp.organizer}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white">{camp.name}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {camp.isRegistered && currentDonor && !isCompleted && (
                      <button
                        type="button"
                        onClick={() => setPassCamp(camp)}
                        className="btn-tactile px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white border border-white/15 font-bold text-xs flex items-center gap-1.5"
                      >
                        <QrCode className="w-4 h-4 text-red-400" />
                        <span>Check-In Pass</span>
                      </button>
                    )}

                    <button
                      onClick={() => onToggleRegister(camp.id)}
                      disabled={isCompleted}
                      className={`btn-tactile px-5 py-2.5 rounded-xl font-bold text-xs shrink-0 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                        camp.isRegistered
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                          : isLive
                          ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-700/40'
                          : 'bg-white hover:bg-neutral-200 text-neutral-950'
                      }`}
                    >
                      {camp.isRegistered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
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

                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-6 max-w-3xl">
                  {camp.description}
                </p>

                {/* Camp Meta Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span>
                      <strong>Date:</strong> {camp.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span>
                      <strong>Time:</strong> {camp.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span className="truncate">
                      <strong>Location:</strong> {camp.location}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400 tabular-nums">
                  <Users className="w-4 h-4 text-red-400" />
                  <span>
                    <strong className="text-white">{camp.registeredDonorsCount}</strong> donors registered for this camp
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-[#0E121B] border border-red-500/35 p-6 shadow-2xl space-y-5 text-center animate-scale-up">
            <button
              onClick={() => setPassCamp(null)}
              className="btn-tactile absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
              aria-label="Close check-in pass"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-950/80 border border-red-700/40 text-[10px] font-black uppercase tracking-wider text-red-300">
                <Droplet className="w-3 h-3 fill-red-400 text-red-400" />
                <span>SZMC Camp Check-In Pass</span>
              </span>
              <h3 className="text-lg font-black text-white leading-snug pt-1">{passCamp.name}</h3>
              <p className="text-xs text-neutral-400">
                {passCamp.date} • {passCamp.location}
              </p>
            </div>

            <div className="mx-auto w-fit p-3 rounded-2xl bg-white shadow-xl border-2 border-red-500/20">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Camp Check-In QR for ${currentDonor.fullName}`}
                  className="w-40 h-40 rounded-lg"
                />
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-neutral-800">
                  <QrCode className="w-16 h-16" />
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-neutral-950/90 border border-white/10 p-3.5 text-left space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white truncate">{currentDonor.fullName}</span>
                <span className="px-2 py-0.5 rounded-lg bg-red-600 text-white font-black text-[11px] shrink-0">
                  {currentDonor.bloodGroup}
                </span>
              </div>
              <p className="text-neutral-400">{currentDonor.batch}</p>
              <div className="pt-1 border-t border-white/5 flex items-center justify-between gap-2">
                <p className="text-[10px] font-mono text-neutral-500 truncate">
                  PASS ID: {passCamp.id.toUpperCase()} · {currentDonor.id.toUpperCase()}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const payload = `SONDHANI-SZMC-CAMP|${passCamp.id}|${currentDonor.id}|${currentDonor.bloodGroup}`;
                    navigator.clipboard?.writeText(payload).then(() => {
                      setPassCopied(true);
                      setTimeout(() => setPassCopied(false), 2000);
                    }).catch(() => {});
                  }}
                  className="btn-tactile px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold text-neutral-200 flex items-center gap-1 shrink-0"
                >
                  {passCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-neutral-400" />
                      <span>Copy Pass</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Present this QR pass or copy the pass code at the Sondhani registration desk for hemoglobin screening and donation credit logging.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
