import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Handshake,
  HeartHandshake,
  Loader2,
  Plus,
  Star,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { PAST_PRESIDENTS, type PastPresidentRecord } from '../../data/pastPresidentsData';
import type { StatsSummary } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import { uploadMediaFile } from '../../utils/uploadImage';
import szmcBuildingClean from '../../assets/images/footer_szmc_building_clean.png';
import rallyBackdrop from '../../assets/images/community_camp_drive_1797318850995.jpg';

interface PastLeadershipViewProps {
  statsSummary?: StatsSummary | null;
  pastPresidents?: PastPresidentRecord[];
  isSuperAdmin?: boolean;
  accessToken?: string | null;
  onSavePastPresidents?: (records: PastPresidentRecord[]) => Promise<boolean>;
  onNavigate: (tab: string) => void;
}

function makeInitials(name: string): string {
  const cleaned = name.replace(/\b(prof|dr|md|mr|mrs|ms)\.?/gi, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

/** Crisp glossy floating 3D blood droplet matching the page edges */
const FloatingDroplet: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 104"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`pl-drop-${uid}`} cx="38%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F04860" />
          <stop offset="35%" stopColor="#C8142E" />
          <stop offset="80%" stopColor="#7C0A1E" />
          <stop offset="100%" stopColor="#460410" />
        </radialGradient>
      </defs>
      <path
        d="M40 6C34 25 10 49 10 71C10 88 23.4 98 40 98C56.6 98 70 88 70 71C70 49 46 25 40 6Z"
        fill={`url(#pl-drop-${uid})`}
      />
      <path
        d="M29 36C21 51 18 62 19 72C19.5 76 22 77 24 74C26 69 27 57 31 46C33 40 34 36 32 34C31 33.5 30 34.5 29 36Z"
        fill="#FFFFFF"
        fillOpacity="0.65"
      />
    </svg>
  );
};

/** Carved mahogany & brushed-gold brass Honor Board plaque matching the screenshot */
const HonorBoardPlaque: React.FC<{
  records: PastPresidentRecord[];
  activeId: string;
  onSelectRecord: (index: number) => void;
  onViewFull: () => void;
}> = ({ records, activeId, onSelectRecord, onViewFull }) => {
  const uid = useId().replace(/:/g, '');
  const curveId = `honor-arch-${uid}`;
  const previewRows = records.slice(0, 3);

  return (
    <div className="relative h-full flex flex-col rounded-[22px] p-2 bg-[linear-gradient(160deg,#F5DFA9_0%,#E2BC72_32%,#F7E8BC_62%,#C89C4E_100%)] border border-[#E7C884] shadow-[0_18px_36px_-18px_rgba(110,48,22,0.42)]">
      {/* Top Honor Board Header */}
      <div className="flex items-center justify-center gap-2 py-1.5 px-3">
        <Trophy className="w-4 h-4 text-[#2B1D0A] shrink-0" />
        <span className="font-jakarta text-[15px] font-extrabold tracking-[-0.02em] text-[#281A09]">
          Honor Board
        </span>
      </div>

      {/* Carved Mahogany Wood Panel */}
      <div className="relative flex-1 flex flex-col justify-between rounded-[14px] p-2.5 sm:p-3 overflow-hidden border-[3px] border-[#5E3219] bg-[radial-gradient(ellipse_at_28%_22%,#9F6740_0%,#6E3D21_48%,#472310_100%)] shadow-[inset_0_2px_10px_rgba(255,220,170,0.22),inset_0_-8px_18px_rgba(20,8,2,0.55)]">
        {/* Subtle wood grain lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-[repeating-linear-gradient(96deg,transparent_0px,transparent_14px,rgba(255,225,180,0.22)_15px,transparent_18px)]"
        />

        {/* Engraved Curved Gold Title Ribbon */}
        <div className="relative z-10 flex flex-col items-center">
          <svg viewBox="0 0 320 68" className="w-full max-w-[290px] h-auto" aria-hidden="true">
            <defs>
              <linearGradient id={`plaque-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B8873A" />
                <stop offset="30%" stopColor="#F3DA94" />
                <stop offset="50%" stopColor="#FFF0BC" />
                <stop offset="72%" stopColor="#E4BA66" />
                <stop offset="100%" stopColor="#9C6E29" />
              </linearGradient>
              <path id={curveId} d="M 32 54 Q 160 6 288 54" />
            </defs>
            {/* Arched brass ribbon */}
            <path
              d="M 18 52 Q 160 -2 302 52 L 292 66 Q 160 18 28 66 Z"
              fill={`url(#plaque-gold-${uid})`}
              stroke="#5A3710"
              strokeWidth="1.5"
            />
            <text
              fill="#2A1705"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="0.8"
              textAnchor="middle"
              fontFamily="Plus Jakarta Sans, Manrope, sans-serif"
            >
              <textPath href={`#${curveId}`} startOffset="50%">
                SONDHANI SZMC UNIT
              </textPath>
            </text>
          </svg>

          {/* Engraved Subtitle Nameplates */}
          <div className="-mt-1.5 w-[88%] rounded-[4px] border border-[#6E4918] bg-[linear-gradient(180deg,#F5DD99_0%,#D9AB56_100%)] py-1 px-2 text-center shadow-sm">
            <p className="text-[8.5px] font-extrabold tracking-[0.06em] uppercase text-[#2A1705] leading-tight">
              Bogura • Est. 1992
            </p>
            <p className="text-[7.5px] font-bold tracking-[0.04em] uppercase text-[#4B2C0C] leading-tight">
              Tenure Record — Past Presidents
            </p>
          </div>
        </div>

        {/* Engraved Brass Ledger Table */}
        <div className="relative z-10 mt-2.5 rounded-[5px] overflow-hidden border border-[#5A3611] bg-[linear-gradient(180deg,#F0D58D_0%,#D6A853_100%)] shadow-inner">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#6C4517] bg-[#C9963D]/45 text-[7.5px] font-extrabold uppercase tracking-[0.03em] text-[#281605]">
                <th className="py-1 px-1.5 border-r border-[#6C4517]/70 w-7 text-center">Sl.</th>
                <th className="py-1 px-1.5 border-r border-[#6C4517]/70">President&apos;s Name</th>
                <th className="py-1 px-1 text-center w-[66px]">From</th>
                <th className="py-1 px-1 text-center w-[60px] border-l border-[#6C4517]/50">To</th>
              </tr>
            </thead>
            <tbody>
              {previewRows.map((row, idx) => {
                const isSelected = row.id === activeId;
                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectRecord(idx)}
                    className={`cursor-pointer border-b last:border-b-0 border-[#6C4517]/55 text-[8.5px] font-bold text-[#241404] transition-colors ${
                      isSelected ? 'bg-[#FFF3C4]/80' : 'hover:bg-[#FFF0BA]/45'
                    }`}
                  >
                    <td className="py-1 px-1 border-r border-[#6C4517]/60 text-center tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-1 px-1.5 border-r border-[#6C4517]/60 truncate max-w-[110px]">
                      {row.name}
                    </td>
                    <td className="py-1 px-1 text-center tabular-nums text-[7.5px]">
                      {row.fromDate}
                    </td>
                    <td className="py-1 px-1 text-center tabular-nums text-[7.5px] border-l border-[#6C4517]/50">
                      {row.toDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Pill Button */}
        <div className="relative z-10 mt-2.5 flex justify-center">
          <button
            type="button"
            onClick={onViewFull}
            className="min-h-[28px] px-4 rounded-full bg-white/95 hover:bg-white text-[#2E1B08] text-[10.5px] font-bold shadow-[0_4px_12px_-4px_rgba(0,0,0,0.45)] inline-flex items-center gap-1.5 transition-transform active:scale-95"
          >
            <span>View Full Honor Board</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

/** Full President Profile Modal */
const PastPresidentProfileModal: React.FC<{
  record: PastPresidentRecord | null;
  onClose: () => void;
}> = ({ record, onClose }) => {
  useModalScrollLock(Boolean(record));

  useEffect(() => {
    if (!record) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="past-president-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[24px] overflow-hidden bg-white dark:bg-[#1A1318] border border-[#F0D5DE] dark:border-white/15 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#2A1E26]/90 border border-[#EBCFD9] dark:border-white/15 text-[#22181E] dark:text-white flex items-center justify-center hover:bg-[#FCE8EE] dark:hover:bg-[#3A2733] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 relative overflow-hidden bg-[linear-gradient(155deg,#8E0D26_0%,#63091B_52%,#3E0511_100%)] min-h-[240px]">
            {record.photoUrl ? (
              <img
                src={record.photoUrl}
                alt={`${record.name} — ${record.roleTitle}`}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-white">
                <span className="font-jakarta text-4xl font-extrabold">{record.initials}</span>
              </div>
            )}
          </div>
          <div className="sm:col-span-7 p-6 space-y-4">
            <div className="space-y-1 pr-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE6ED] dark:bg-[#6E1A32]/40 px-3 py-1 text-[11px] font-bold text-[#8E122B] dark:text-[#F8BAC8]">
                <Calendar className="w-3 h-3" />
                <span>{record.eraLabel}</span>
              </span>
              <h3
                id="past-president-modal-title"
                className="font-jakarta text-2xl font-extrabold text-[#161926] dark:text-white pt-1"
              >
                {record.name}
              </h3>
              <p className="text-sm font-semibold text-[#A01734] dark:text-[#F48BA3]">
                {record.spotlightRole}
              </p>
              <p className="text-xs text-[#645960] dark:text-[#BBAAB2]">{record.batchLabel}</p>
            </div>

            <blockquote className="rounded-xl p-3.5 border-l-[3px] border-[#C81D39] bg-[#FFF4F7] dark:bg-[#26161F] text-sm italic text-[#2D2228] dark:text-[#ECE2E7] leading-relaxed">
              &ldquo;{record.quote}&rdquo;
            </blockquote>

            <p className="text-sm text-[#433E45] dark:text-[#D5C9D0] leading-relaxed">
              {record.bio}
            </p>

            <div className="pt-2 border-t border-[#F0DFE5] dark:border-white/10 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#8E122B] dark:text-[#F48BA3]">
                Key Contributions
              </p>
              <ul className="space-y-1.5">
                {record.contributions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#3D353C] dark:text-[#D5C9D0]"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C81D39] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Full Engraved Honor Board Modal */
const FullHonorBoardModal: React.FC<{
  open: boolean;
  records: PastPresidentRecord[];
  onClose: () => void;
  onSelect: (index: number) => void;
}> = ({ open, records, onClose, onSelect }) => {
  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="full-honor-board-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-[24px] p-3 bg-[linear-gradient(155deg,#F6E2AC_0%,#DFAF5C_45%,#C3903B_100%)] border-2 border-[#EED28C] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close honor board"
          className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-[#3A1E0C]/85 text-[#FCE8B2] hover:bg-[#522B12] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="rounded-[16px] p-5 sm:p-6 border-[3px] border-[#5E3219] bg-[radial-gradient(ellipse_at_30%_20%,#9B623B_0%,#66371D_55%,#3F1F0E_100%)] text-center">
          <div className="inline-flex items-center gap-2 text-[#FFE8A6] mb-1">
            <Trophy className="w-5 h-5" />
            <h3
              id="full-honor-board-title"
              className="font-jakarta text-xl sm:text-2xl font-extrabold tracking-tight"
            >
              Official Honor Board — Past Presidents
            </h3>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F1D288]/90 mb-4">
            Sondhani • Shaheed Ziaur Rahman Medical College Unit, Bogura • Est. 1992
          </p>

          <div className="rounded-lg overflow-hidden border-2 border-[#6B4316] bg-[linear-gradient(180deg,#F5DD9B_0%,#D9A852_100%)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#6C4517] bg-[#C69036]/45 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#261404]">
                    <th className="py-2.5 px-3 border-r border-[#6C4517]/70 text-center w-14">Sl. No.</th>
                    <th className="py-2.5 px-3 border-r border-[#6C4517]/70">President&apos;s Name</th>
                    <th className="py-2.5 px-3 border-r border-[#6C4517]/70 hidden sm:table-cell">Designation</th>
                    <th className="py-2.5 px-3 border-r border-[#6C4517]/70 text-center">From</th>
                    <th className="py-2.5 px-3 text-center">To</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, idx) => (
                    <tr
                      key={rec.id}
                      onClick={() => {
                        onSelect(idx);
                        onClose();
                      }}
                      className="cursor-pointer border-b last:border-b-0 border-[#6C4517]/55 text-xs font-bold text-[#241404] hover:bg-[#FFF2C2]/75 transition-colors"
                    >
                      <td className="py-2.5 px-3 border-r border-[#6C4517]/60 text-center tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 border-r border-[#6C4517]/60">{rec.name}</td>
                      <td className="py-2.5 px-3 border-r border-[#6C4517]/60 hidden sm:table-cell font-semibold">
                        {rec.roleTitle}
                      </td>
                      <td className="py-2.5 px-3 border-r border-[#6C4517]/60 text-center tabular-nums">
                        {rec.fromDate}
                      </td>
                      <td className="py-2.5 px-3 text-center tabular-nums">{rec.toDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#F5DE9F]/85">
            Click any row to inspect that president&apos;s tenure spotlight and key contributions.
          </p>
        </div>
      </div>
    </div>
  );
};

/** Super Admin Quick-Add Modal for automatically creating new Past President cards */
const AddPastPresidentModal: React.FC<{
  open: boolean;
  accessToken?: string | null;
  onClose: () => void;
  onCreate: (record: PastPresidentRecord) => Promise<boolean>;
}> = ({ open, accessToken, onClose, onCreate }) => {
  useModalScrollLock(open);
  const [name, setName] = useState('');
  const [eraLabel, setEraLabel] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('Present');
  const [roleTitle, setRoleTitle] = useState('President');
  const [badgeLabel, setBadgeLabel] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [quote, setQuote] = useState('');
  const [bio, setBio] = useState('');
  const [contributionsText, setContributionsText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadMediaFile(file, 'cms', accessToken);
      if (res?.url) {
        setPhotoUrl(res.url);
      } else {
        setError('Could not upload image. Try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter the member name.');
      return;
    }
    const cleanEra = eraLabel.trim() || '2025 – 2026';
    const cleanRole = roleTitle.trim() || 'President';
    const contributions = contributionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const newRecord: PastPresidentRecord = {
      id: `past-${Date.now()}`,
      eraLabel: cleanEra,
      fromDate: fromDate.trim() || '01/01/2025',
      toDate: toDate.trim() || 'Present',
      name: cleanName,
      roleTitle: cleanRole,
      spotlightRole: `${cleanRole} (${cleanEra})`,
      badgeLabel: badgeLabel.trim() || undefined,
      photoUrl: photoUrl.trim() || undefined,
      initials: makeInitials(cleanName),
      quote: quote.trim() || 'Serving humanity through voluntary blood donation.',
      bio:
        bio.trim() ||
        `${cleanName} served Sondhani SZMC Unit during ${cleanEra}, strengthening voluntary blood donation and campus humanitarian service.`,
      contributions:
        contributions.length > 0
          ? contributions
          : [
              'Guided voluntary blood donation drives',
              'Strengthened emergency donor dispatch',
            ],
      batchLabel: 'MBBS Alumni · SZMC',
      officeDesk: 'Unit Leadership',
    };

    setSaving(true);
    setError(null);
    const ok = await onCreate(newRecord);
    setSaving(false);
    if (ok) {
      setName('');
      setEraLabel('');
      setFromDate('');
      setToDate('Present');
      setRoleTitle('President');
      setBadgeLabel('');
      setPhotoUrl('');
      setQuote('');
      setBio('');
      setContributionsText('');
      onClose();
    } else {
      setError('Failed to save card. Please verify your Super Admin session.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-past-president-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-white dark:bg-[#1A1318] border border-[#F0D3DD] dark:border-white/15 shadow-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 pr-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#A01734] dark:text-[#F48BA3]">
              Super Admin Tool
            </p>
            <h3
              id="add-past-president-title"
              className="font-jakarta text-xl font-extrabold text-[#161926] dark:text-white"
            >
              Add Past Leadership Card
            </h3>
            <p className="text-xs text-[#5E5258] dark:text-[#C5B6BE]">
              Automatically creates a new portrait card (7 per row) and adds the member to the Official Honor Board.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FCE8EE] dark:bg-[#2A1B24] text-[#7A0E26] dark:text-[#F8BAC8] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900/50 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          {/* Portrait Upload */}
          <div className="sm:col-span-4 space-y-2">
            <div className="aspect-[4/4.2] w-full rounded-2xl overflow-hidden border border-dashed border-[#DF9BB0] dark:border-[#9E3552]/60 bg-[#FFF5F8] dark:bg-[#26161F] flex items-center justify-center">
              {photoUrl ? (
                <img src={photoUrl} alt="Preview" className="w-full h-full object-cover object-top" />
              ) : (
                <div className="text-center p-3 text-[#8E5668] dark:text-[#CFA8B6]">
                  <Upload className="w-6 h-6 mx-auto mb-1" />
                  <p className="text-[11px] font-semibold">Upload Apron Photo</p>
                </div>
              )}
            </div>
            <label className="w-full cursor-pointer min-h-[36px] px-3 rounded-xl bg-[#FCE6ED] hover:bg-[#F8D3DF] dark:bg-[#4A1829] dark:hover:bg-[#5E1D33] text-[#7A0E26] dark:text-[#F8BAC8] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Choose Portrait'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Core Fields */}
          <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Full Name *</span>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Tanvir Ahmed"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Era / Tenure</span>
              <input
                type="text"
                value={eraLabel}
                onChange={(e) => setEraLabel(e.target.value)}
                placeholder="2024 – 2026"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Role Title</span>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="President"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">From Date</span>
              <input
                type="text"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                placeholder="01/01/2024"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">To Date</span>
              <input
                type="text"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                placeholder="31/12/2025"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Optional Badge</span>
              <input
                type="text"
                value={badgeLabel}
                onChange={(e) => setBadgeLabel(e.target.value)}
                placeholder="e.g. Present Era or Founding Era"
                className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
              />
            </label>
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Pull Quote</span>
          <input
            type="text"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="A short inspirational message from this leader..."
            className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">Short Biography</span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Brief summary of their leadership legacy..."
              className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#3D2E35] dark:text-[#DECED5]">
              Key Contributions (one per line)
            </span>
            <textarea
              rows={3}
              value={contributionsText}
              onChange={(e) => setContributionsText(e.target.value)}
              placeholder={'Expanded voluntary donor network\nOrganized rural medical camps'}
              className="w-full px-3 py-2 rounded-xl border border-[#EBCFD9] dark:border-white/15 bg-[#FFF9FB] dark:bg-[#23151E] text-sm"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-full border border-[#EBCFD9] dark:border-white/15 text-xs font-bold text-[#4A3B43] dark:text-[#DECED5]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="min-h-[40px] px-6 rounded-full bg-gradient-to-r from-[#7B0D25] via-[#A91836] to-[#D0233E] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_10px_22px_-8px_rgba(140,16,42,0.55)] disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{saving ? 'Creating Card...' : 'Create Card'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export const PastLeadershipView: React.FC<PastLeadershipViewProps> = ({
  statsSummary,
  pastPresidents,
  isSuperAdmin = false,
  accessToken,
  onSavePastPresidents,
  onNavigate,
}) => {
  const records = useMemo(
    () => (Array.isArray(pastPresidents) && pastPresidents.length > 0 ? pastPresidents : PAST_PRESIDENTS),
    [pastPresidents]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showAllRows, setShowAllRows] = useState(false);
  const [profileModalRecord, setProfileModalRecord] = useState<PastPresidentRecord | null>(null);
  const [isHonorBoardOpen, setIsHonorBoardOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  const ROW_SIZE = 7;
  const timelineEras = useMemo(() => records.slice(0, ROW_SIZE), [records]);
  const visiblePresidents = useMemo(
    () => (showAllRows ? records : records.slice(0, ROW_SIZE)),
    [showAllRows, records]
  );
  const hasMoreRows = records.length > ROW_SIZE;
  const activePresident = records[selectedIndex] ?? records[0];

  const metrics = useMemo(
    () => [
      {
        label: 'Verified Donors',
        value:
          statsSummary?.totalDonors && statsSummary.totalDonors >= 100
            ? `${statsSummary.totalDonors.toLocaleString()}+`
            : '1,250+',
        Icon: Users,
      },
      {
        label: 'Total Donations',
        value:
          statsSummary?.totalVerifiedDonations && statsSummary.totalVerifiedDonations >= 50
            ? `${statsSummary.totalVerifiedDonations.toLocaleString()}+`
            : '850+',
        Icon: Droplet,
      },
      {
        label: 'Units Donated',
        value:
          statsSummary?.totalVerifiedDonations && statsSummary.totalVerifiedDonations >= 200
            ? `${(statsSummary.totalVerifiedDonations * 3).toLocaleString()}+`
            : '4,200+',
        Icon: HeartHandshake,
      },
      {
        label: 'Emergency Support',
        value: '24/7',
        Icon: Handshake,
      },
    ],
    [statsSummary]
  );

  const handleStep = (direction: -1 | 1) => {
    setSelectedIndex((prev) => {
      const next = (prev + direction + records.length) % records.length;
      return next;
    });
    if (railRef.current) {
      railRef.current.scrollBy({ left: direction * 220, behavior: 'smooth' });
    }
  };

  const handleCreatePastPresident = async (newRecord: PastPresidentRecord): Promise<boolean> => {
    if (!onSavePastPresidents) return false;
    const nextList = [...records, newRecord];
    const ok = await onSavePastPresidents(nextList);
    if (ok) {
      setShowAllRows(true);
      setSelectedIndex(nextList.length - 1);
    }
    return ok;
  };

  return (
    <div className="relative overflow-hidden bg-[linear-gradient(180deg,#FFFDFE_0%,#FFF4F7_35%,#FCE6EE_72%,#F7CCD9_100%)] dark:bg-[linear-gradient(180deg,#120D12_0%,#180F17_38%,#22111B_76%,#2D101E_100%)] min-h-[calc(100vh-76px)] pb-12">
      {/* HERO ATMOSPHERE BAND */}
      <div className="relative overflow-hidden pt-5 pb-12 sm:pt-7 sm:pb-16 lg:pb-20">
        {/* Top bar: Back to Home + Super Admin quick-add button */}
        <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 mb-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 dark:bg-[#23151E]/85 border border-[#ECC6D3] dark:border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#7A1028] dark:text-[#F8BAC8] hover:bg-white dark:hover:bg-[#311B29] shadow-sm backdrop-blur-sm transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          {isSuperAdmin && onSavePastPresidents && (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7B0D25] via-[#A91836] to-[#D0233E] hover:from-[#66091D] hover:to-[#B91C35] text-white px-4 py-1.5 text-xs font-bold shadow-[0_8px_20px_-8px_rgba(140,16,42,0.58)] transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Past President</span>
            </button>
          )}
        </div>

        {/* Left Crimson-Tinted Rally Photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute top-0 left-0 bottom-0 w-[38%] lg:w-[34%] z-0"
        >
          <img
            src={rallyBackdrop}
            alt=""
            className="w-full h-full object-cover object-center opacity-70 dark:opacity-35 [mask-image:linear-gradient(to_right,black_38%,transparent_100%)]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(130,12,36,0.72)_0%,rgba(176,24,54,0.45)_52%,rgba(255,247,250,0)_100%)]" />
        </div>

        {/* Right SZMC Campus Building Silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute top-2 right-0 bottom-0 w-[40%] lg:w-[36%] z-0"
        >
          <img
            src={szmcBuildingClean}
            alt=""
            className="w-full h-full object-contain object-right-bottom opacity-80 mix-blend-multiply dark:opacity-20 dark:mix-blend-screen [mask-image:linear-gradient(to_left,black_48%,transparent_100%)]"
          />
        </div>

        {/* Left Handwritten Quote */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-8 xl:left-14 bottom-12 z-10 max-w-[260px] pointer-events-none select-none -rotate-[3deg]"
        >
          <p className="font-script text-[22px] xl:text-[25px] leading-[1.12] font-bold text-white drop-shadow-[0_2px_10px_rgba(95,8,26,0.65)]">
            &ldquo;A legacy of humanity,
            <br />
            Carried forward for generations&hellip;&rdquo;
          </p>
        </div>

        {/* Right Handwritten Signature */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute right-10 xl:right-16 top-14 z-10 pointer-events-none select-none -rotate-[6deg]"
        >
          <p className="font-script text-[28px] xl:text-[32px] font-bold leading-none text-[#8F122A] dark:text-[#F8BAC8]">
            Together for Life <span className="text-[#C81633] font-sans text-[22px]">♡</span>
          </p>
        </div>

        {/* Center Heading Stack */}
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB5C5] dark:border-[#9E3552]/60 bg-[#FCE6ED]/90 dark:bg-[#2B1520]/90 px-4 py-1.5 shadow-[0_6px_16px_-10px_rgba(122,15,40,0.28)]">
            <Star className="w-3.5 h-3.5 fill-[#C81834] text-[#C81834] dark:fill-[#F4728A] dark:text-[#F4728A]" />
            <span className="font-jakarta text-xs font-bold text-[#7A0E26] dark:text-[#F8BAC8]">
              Our Legacy
            </span>
          </div>

          <h1 className="mt-3 font-jakarta text-[36px] sm:text-[48px] lg:text-[56px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#11152A] dark:text-white">
            Past{' '}
            <span className="bg-gradient-to-r from-[#8E0E26] via-[#CA1E3B] to-[#98112D] dark:from-[#FF8FA6] dark:via-[#F46885] dark:to-[#E24869] bg-clip-text text-transparent">
              Presidents
            </span>
          </h1>

          <p className="mt-2.5 text-[13.5px] sm:text-[16px] font-medium text-[#2E252B] dark:text-[#DECED5]">
            Journey of Dedication, Service and Compassion Since 1992
          </p>

          {/* Tapered crimson divider with centered blood drop */}
          <div
            aria-hidden="true"
            className="mt-3.5 flex items-center justify-center gap-2 max-w-[340px] mx-auto"
          >
            <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent to-[#9E1632]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#9E1632]" />
            <svg viewBox="0 0 16 20" className="w-3.5 h-4.5 fill-[#9E122C] dark:fill-[#F4728A]">
              <path d="M8 1C6.7 5 2 9.4 2 13.4C2 16.7 4.7 19.2 8 19.2C11.3 19.2 14 16.7 14 13.4C14 9.4 9.3 5 8 1Z" />
            </svg>
            <span className="w-1.5 h-1.5 rotate-45 bg-[#9E1632]" />
            <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent to-[#9E1632]" />
          </div>
        </div>

        {/* Bottom curved white-pink wave edge separating hero & timeline */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[46px] sm:h-[62px] z-[5]"
        >
          <path
            d="M0 36C240 82 500 8 760 44C1020 80 1240 16 1440 52V80H0V36Z"
            fill="#F9A8BF"
            fillOpacity="0.6"
            className="dark:fill-[#5E1A2D]/60"
          />
          <path
            d="M0 54C260 12 520 74 790 48C1060 22 1280 76 1440 42V80H0V54Z"
            fill="#FFF7FA"
            className="dark:fill-[#1A1118]"
          />
        </svg>
      </div>

      {/* MAIN CONTENT STAGE */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 space-y-5 sm:space-y-6">
        {/* 1. TIMELINE ERA SCRUBBER */}
        <div className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="relative min-w-[780px] mx-auto px-4">
            {/* Horizontal connecting crimson timeline rule */}
            <div
              aria-hidden="true"
              className="absolute left-8 right-8 bottom-[7px] h-[1.5px] bg-[#DE8299]/75 dark:bg-[#9E3552]/65"
            />
            <div className="relative grid grid-cols-7 gap-2">
              {timelineEras.map((item, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="group flex flex-col items-center gap-2 focus-visible:outline-none"
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold whitespace-nowrap transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#7B0D25] via-[#AE1937] to-[#D0233E] text-white shadow-[0_8px_18px_-6px_rgba(140,16,42,0.65)] scale-[1.03]'
                          : 'bg-white/75 dark:bg-[#23151E]/85 text-[#2C2026] dark:text-[#DECED5] border border-[#EED2DC] dark:border-white/10 group-hover:bg-white dark:group-hover:bg-[#311B29]'
                      }`}
                    >
                      {isActive && <Calendar className="w-3.5 h-3.5 shrink-0" />}
                      <span className="tabular-nums">{item.eraLabel}</span>
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full border-2 transition-all ${
                        isActive
                          ? 'bg-[#C81834] border-white shadow-[0_0_0_3px_rgba(200,24,52,0.28)] scale-110'
                          : 'bg-[#C82341] border-[#FFF5F8] dark:border-[#1A1118]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. 7-CARD PAST PRESIDENTS GRID (expands below upper row on right arrow click) */}
        <div className="relative">
          {/* Left Floating Arrow */}
          <button
            type="button"
            onClick={() => {
              if (showAllRows) {
                setShowAllRows(false);
                if (selectedIndex >= ROW_SIZE) setSelectedIndex(0);
              } else {
                handleStep(-1);
              }
            }}
            aria-label={showAllRows ? 'Show fewer past presidents' : 'Previous president'}
            className="hidden sm:flex absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 dark:bg-[#24161F]/95 border border-[#F0CFD9] dark:border-white/15 text-[#A41634] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-[#3A1E2D] shadow-[0_10px_24px_-8px_rgba(122,15,40,0.28)] items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Floating Arrow — toggles showing more rows below (7 per row) */}
          <button
            type="button"
            onClick={() => {
              if (hasMoreRows) {
                setShowAllRows((prev) => !prev);
              } else {
                handleStep(1);
              }
            }}
            aria-expanded={hasMoreRows ? showAllRows : undefined}
            aria-label={
              showAllRows ? 'Collapse additional past presidents' : 'Show more past presidents below'
            }
            title={showAllRows ? 'Show only top 7' : `Show ${records.length - ROW_SIZE} more below`}
            className={`hidden sm:flex absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full border shadow-[0_10px_24px_-8px_rgba(122,15,40,0.28)] items-center justify-center transition-all duration-200 ${
              showAllRows
                ? 'bg-gradient-to-r from-[#7B0D25] to-[#C81834] border-transparent text-white'
                : 'bg-white/95 dark:bg-[#24161F]/95 border-[#F0CFD9] dark:border-white/15 text-[#A41634] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-[#3A1E2D]'
            }`}
          >
            <ChevronRight
              className={`w-5 h-5 transition-transform duration-200 ${
                showAllRows ? 'rotate-90' : ''
              }`}
            />
          </button>

          {/* Outer Soft Blush Rail Container */}
          <div className="rounded-[24px] bg-white/75 dark:bg-[#1B1219]/75 border border-[#F2D5DF] dark:border-white/10 p-3 sm:p-3.5 shadow-[0_18px_40px_-24px_rgba(128,18,44,0.24)] backdrop-blur-sm">
            <div
              ref={railRef}
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3"
            >
              {visiblePresidents.map((president, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <motion.button
                    layout
                    initial={idx >= ROW_SIZE ? { opacity: 0, y: 12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: idx >= ROW_SIZE ? (idx - ROW_SIZE) * 0.03 : 0,
                    }}
                    key={president.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`group relative w-full flex flex-col rounded-[18px] p-2 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81834] ${
                      isActive
                        ? 'bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF1F5_100%)] dark:bg-[linear-gradient(180deg,#2C1622_0%,#391727_100%)] ring-2 ring-[#DC223E] shadow-[0_14px_30px_-14px_rgba(200,24,52,0.42)] -translate-y-0.5'
                        : 'bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF7FA_100%)] dark:bg-[linear-gradient(180deg,#21151E_0%,#291722_100%)] border border-[#EED3DD] dark:border-white/10 hover:border-[#DE95AC] hover:-translate-y-0.5 shadow-[0_8px_20px_-14px_rgba(120,18,40,0.18)]'
                    }`}
                  >
                    {/* Top Era Badge on Founding / Present or active card */}
                    {(president.badgeLabel || isActive) && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#7B0D25] via-[#A91836] to-[#CF233E] px-2.5 py-[3px] text-[9.5px] font-bold text-white shadow-[0_6px_14px_-6px_rgba(140,16,42,0.65)] whitespace-nowrap">
                        <Star className="w-2.5 h-2.5 fill-white" />
                        <span>{president.badgeLabel || president.eraLabel}</span>
                      </span>
                    )}

                    {/* Pink-crimson portrait frame */}
                    <div className="relative w-full aspect-[1/0.92] rounded-[12px] overflow-hidden bg-[linear-gradient(160deg,#FCE8EE_0%,#F6C7D6_52%,#E989A6_100%)] dark:bg-[linear-gradient(160deg,#3B1B29_0%,#5C1C34_100%)]">
                      {president.photoUrl ? (
                        <img
                          src={president.photoUrl}
                          alt={president.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="font-jakarta text-xl font-extrabold text-[#7E0E26] dark:text-[#F8BAC8]">
                            {president.initials}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Text Stack */}
                    <div className="pt-2.5 pb-1 px-0.5 space-y-0.5">
                      <p className="font-jakarta text-[12px] font-extrabold leading-tight tracking-[-0.015em] text-[#171B2B] dark:text-white line-clamp-1">
                        {president.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#2E252C] dark:text-[#DECED5] tabular-nums">
                        ({president.eraLabel})
                      </p>
                      <p className="text-[10px] font-medium text-[#5A4E55] dark:text-[#BBAAB2]">
                        {president.roleTitle}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. FEATURE SPOTLIGHT + HONOR BOARD ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Spotlight Card — Vibrant Pink-Crimson Background */}
          <div className="relative overflow-hidden lg:col-span-8 rounded-[24px] bg-[linear-gradient(128deg,#7A0A28_0%,#B81642_38%,#E02B60_76%,#F15C88_100%)] dark:bg-[linear-gradient(128deg,#4E071B_0%,#7C0E2D_44%,#A81943_82%,#C62B5A_100%)] border border-[#F79AB7]/70 dark:border-[#F0759A]/40 p-4 sm:p-5 shadow-[0_24px_50px_-20px_rgba(176,18,62,0.52)]">
            {/* Vibrant pink-crimson sweeping ribbon sheen & highlight glow */}
            <svg
              aria-hidden="true"
              viewBox="0 0 920 340"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full z-0"
            >
              <path
                d="M-20 260C160 150 350 280 560 140C710 40 820 18 960 -10V180C820 220 680 175 510 270C330 370 140 310 -20 350V260Z"
                fill="#FF8FB1"
                fillOpacity="0.22"
              />
              <path
                d="M280 350C460 220 640 285 950 95V250C760 320 560 330 400 360H280Z"
                fill="#FFFFFF"
                fillOpacity="0.12"
              />
              <path
                d="M0 40C200 -20 390 110 620 20C740 -26 840 10 940 50"
                stroke="#FFD1E0"
                strokeOpacity="0.26"
                strokeWidth="3"
                fill="none"
              />
            </svg>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#FF8FB2]/35 blur-3xl z-0"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 w-80 h-64 rounded-full bg-[#5B041B]/35 blur-3xl z-0"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activePresident.id}
                initial={{ opacity: 0.25, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24 }}
                className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch"
              >
                {/* Crimson Velvet Portrait Box */}
                <div className="md:col-span-4 relative rounded-[18px] overflow-hidden aspect-[4/4.2] md:aspect-auto md:min-h-[250px] bg-[linear-gradient(155deg,#8E0D26_0%,#63091B_55%,#3B0510_100%)] ring-2 ring-white/35 shadow-[0_16px_32px_-14px_rgba(68,4,20,0.65)]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 260"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                  >
                    <path
                      d="M0 160C55 110 120 190 220 125V260H0V160Z"
                      fill="#C81D39"
                      fillOpacity="0.4"
                    />
                    <path
                      d="M0 205C70 165 140 225 220 175V260H0V205Z"
                      fill="#EC5473"
                      fillOpacity="0.28"
                    />
                  </svg>
                  {activePresident.photoUrl ? (
                    <img
                      src={activePresident.photoUrl}
                      alt={activePresident.name}
                      className="relative z-10 w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="relative z-10 w-full h-full flex items-center justify-center text-white">
                      <span className="font-jakarta text-5xl font-extrabold">
                        {activePresident.initials}
                      </span>
                    </div>
                  )}
                </div>

                {/* Middle Biography Column */}
                <div className="md:col-span-4 md:pr-3 flex flex-col justify-center space-y-2.5 md:border-r md:border-white/25">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 border border-white/35 backdrop-blur-sm px-3 py-1 text-[11.5px] font-bold text-white tabular-nums shadow-sm">
                      <Calendar className="w-3.5 h-3.5 text-white" />
                      <span>{activePresident.eraLabel}</span>
                    </span>
                  </div>

                  <div>
                    <h2 className="font-jakarta text-2xl font-extrabold tracking-[-0.025em] text-white drop-shadow-[0_2px_10px_rgba(74,4,24,0.28)] leading-tight">
                      {activePresident.name}
                    </h2>
                    <p className="mt-0.5 text-sm font-bold text-[#FFE3EE]">
                      {activePresident.spotlightRole}
                    </p>
                  </div>

                  <p className="text-[12.5px] italic text-white/95 leading-relaxed">
                    &ldquo;{activePresident.quote}&rdquo;
                  </p>

                  <p className="text-[12px] text-white/88 leading-relaxed">
                    {activePresident.bio}
                  </p>
                </div>

                {/* Right Key Contributions Column */}
                <div className="md:col-span-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-white/22 border border-white/35 flex items-center justify-center backdrop-blur-sm">
                        <Star className="w-3.5 h-3.5 fill-white text-white" />
                      </span>
                      <h3 className="font-jakarta text-[15px] font-extrabold text-white drop-shadow-[0_1px_6px_rgba(74,4,24,0.25)]">
                        Key Contributions
                      </h3>
                    </div>

                    <ul className="space-y-2">
                      {activePresident.contributions.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-[12px] font-medium text-white/95 leading-snug"
                        >
                          <Check className="w-3.5 h-3.5 text-[#FFE0EB] stroke-[2.75] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setProfileModalRecord(activePresident)}
                    className="btn-tactile w-full min-h-[42px] px-5 rounded-full bg-white hover:bg-[#FFF1F6] text-[#8E0E31] text-[13px] font-bold shadow-[0_14px_28px_-10px_rgba(70,4,22,0.55)] inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>View Full Profile</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Carved Mahogany & Brass Honor Board Plaque */}
          <div className="lg:col-span-4">
            <HonorBoardPlaque
              records={records}
              activeId={activePresident.id}
              onSelectRecord={(idx) => setSelectedIndex(idx)}
              onViewFull={() => setIsHonorBoardOpen(true)}
            />
          </div>
        </div>

        {/* 4. BOTTOM STATS BAR + CRIMSON BRAND PILL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pt-1">
          <div className="lg:col-span-9 rounded-[26px] bg-white/90 dark:bg-[#1E141B]/90 border border-[#F2D5DF] dark:border-white/10 shadow-[0_16px_34px_-22px_rgba(128,18,44,0.28)] px-4 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 items-center">
            {metrics.map((metric, idx) => {
              const Icon = metric.Icon;
              return (
                <div
                  key={metric.label}
                  className={`flex items-center justify-center gap-3 px-2 ${
                    idx > 0 ? 'sm:border-l sm:border-[#EED2DC] dark:sm:border-white/10' : ''
                  }`}
                >
                  <Icon className="w-8 h-8 text-[#C81834] dark:text-[#F4728A] shrink-0" />
                  <div className="leading-tight">
                    <p className="font-jakarta text-xl sm:text-[22px] font-extrabold text-[#7B0D25] dark:text-[#F8BAC8] tabular-nums">
                      {metric.value}
                    </p>
                    <p className="text-[11px] font-semibold text-[#3C3037] dark:text-[#C5B6BE]">
                      {metric.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="lg:col-span-3 rounded-[26px] bg-gradient-to-r from-[#5D081B] via-[#8E102C] to-[#7B0D25] hover:from-[#4E0616] hover:to-[#6F0C22] text-white px-6 py-4 shadow-[0_16px_32px_-16px_rgba(110,10,30,0.65)] flex items-center justify-center gap-3 transition-all"
          >
            <svg viewBox="0 0 36 34" className="w-8 h-8 shrink-0 fill-none" aria-hidden="true">
              <path
                d="M18 30C18 30 5 21.8 5 12.6C5 8.1 8.5 4.8 12.8 4.8C15.2 4.8 17 6 18 7.8C19 6 20.8 4.8 23.2 4.8C27.5 4.8 31 8.1 31 12.6C31 21.8 18 30 18 30Z"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18 13C17.2 15.2 14.8 17.5 14.8 19.6C14.8 21.4 16.2 22.8 18 22.8C19.8 22.8 21.2 21.4 21.2 19.6C21.2 17.5 18.8 15.2 18 13Z"
                fill="#FFFFFF"
              />
            </svg>
            <div className="text-left leading-tight">
              <p className="font-jakarta text-lg font-extrabold tracking-[-0.02em]">
                Together for Life
              </p>
              <p className="text-[10.5px] font-medium text-white/80">
                Sondhani • SZMC Unit, Bogura
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Corner Glossy Floating Droplets & Waves */}
      <FloatingDroplet className="absolute bottom-6 left-2 w-8 opacity-90 z-0" />
      <FloatingDroplet className="absolute bottom-24 right-2 w-10 opacity-90 z-0" />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[54px] z-0"
      >
        <path
          d="M0 40C280 90 540 12 860 46C1140 76 1310 20 1440 34V90H0V40Z"
          fill="#E96D8C"
          fillOpacity="0.45"
          className="dark:fill-[#6E1A32]/50"
        />
        <path
          d="M0 64C300 28 600 84 960 54C1220 32 1360 66 1440 52V90H0V64Z"
          fill="#A91836"
          fillOpacity="0.65"
          className="dark:fill-[#4E0F21]/75"
        />
      </svg>

      {/* Modals */}
      <PastPresidentProfileModal
        record={profileModalRecord}
        onClose={() => setProfileModalRecord(null)}
      />
      <FullHonorBoardModal
        open={isHonorBoardOpen}
        records={records}
        onClose={() => setIsHonorBoardOpen(false)}
        onSelect={(idx) => setSelectedIndex(idx)}
      />
      <AddPastPresidentModal
        open={isAddModalOpen}
        accessToken={accessToken}
        onClose={() => setIsAddModalOpen(false)}
        onCreate={handleCreatePastPresident}
      />
    </div>
  );
};
