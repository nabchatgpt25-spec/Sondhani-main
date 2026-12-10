import React, { useEffect, useState } from 'react';
import {
  Droplet,
  Award,
  Calendar,
  MapPin,
  CheckCircle2,
  Share2,
  Clock,
  ExternalLink,
  ChevronRight,
  Pencil,
  LayoutDashboard,
  X,
  Loader2,
  Lock,
  Upload,
} from 'lucide-react';
import {
  AvailabilityStatus,
  Certificate,
  ContactPreference,
  DonationRecord,
  Donor,
  PrivacyLevel,
} from '../../types';
import { SYSTEM_ACHIEVEMENTS } from '../../data/mockData';
import { EligibilityCooldownRing } from './EligibilityCooldownRing';
import { uploadMediaFile } from '../../utils/uploadImage';

interface DonorProfileViewProps {
  donor: Donor;
  donationHistory: DonationRecord[];
  certificates: Certificate[];
  onOpenCertificate: (cert: Certificate) => void;
  onOpenRecordDonation: () => void;
  onOpenDashboard?: () => void;
  onUpdateProfile?: (updates: Partial<Donor>) => Promise<{ ok: boolean; error?: string }>;
  isOwner?: boolean;
}

export const DonorProfileView: React.FC<DonorProfileViewProps> = ({
  donor,
  donationHistory,
  certificates,
  onOpenCertificate,
  onOpenRecordDonation,
  onOpenDashboard,
  onUpdateProfile,
  isOwner = false,
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'donations' | 'achievements' | 'certificates'>('overview');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Edit Profile form state
  const [fullName, setFullName] = useState(donor.fullName);
  const [batch, setBatch] = useState(donor.batch);
  const [districtArea, setDistrictArea] = useState(donor.districtArea);
  const [phoneNumber, setPhoneNumber] = useState(donor.phoneNumber);
  const [bio, setBio] = useState(donor.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(donor.avatarUrl);
  const [coverUrl, setCoverUrl] = useState(donor.coverUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(donor.availabilityStatus);
  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>(donor.privacyLevel);
  const [contactPreference, setContactPreference] = useState<ContactPreference>(donor.contactPreference);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(donor.fullName);
    setBatch(donor.batch);
    setDistrictArea(donor.districtArea);
    setPhoneNumber(donor.phoneNumber);
    setBio(donor.bio || '');
    setAvatarUrl(donor.avatarUrl);
    setCoverUrl(donor.coverUrl || '');
    setAvailabilityStatus(donor.availabilityStatus);
    setPrivacyLevel(donor.privacyLevel);
    setContactPreference(donor.contactPreference);
  }, [donor]);

  useEffect(() => {
    if (!showShareModal && !showEditModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowShareModal(false);
        setShowEditModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showShareModal, showEditModal]);

  const isAvailable = donor.availabilityStatus === 'available';

  const unlockedIds = new Set(donor.achievements.map((a) => a.id));
  const nextMilestone = SYSTEM_ACHIEVEMENTS.find((a) => a.threshold > donor.donationCount);
  const previousThreshold = (() => {
    if (!nextMilestone) return donor.donationCount;
    const prev = [...SYSTEM_ACHIEVEMENTS]
      .reverse()
      .find((a) => a.threshold <= donor.donationCount);
    return prev ? prev.threshold : 0;
  })();
  const milestoneSpan = nextMilestone ? Math.max(1, nextMilestone.threshold - previousThreshold) : 1;
  const milestoneProgressPct = nextMilestone
    ? Math.min(100, Math.round(((donor.donationCount - previousThreshold) / milestoneSpan) * 100))
    : 100;

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/?donor=${encodeURIComponent(donor.id)}`;
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    setEditError(null);
    setSaving(true);
    const res = await onUpdateProfile({
      fullName: fullName.trim(),
      batch: batch.trim(),
      districtArea: districtArea.trim(),
      phoneNumber: phoneNumber.trim(),
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim(),
      coverUrl: coverUrl.trim() || undefined,
      availabilityStatus,
      privacyLevel,
      contactPreference,
    });
    setSaving(false);
    if (!res.ok) {
      setEditError(res.error || 'Failed to update profile.');
      return;
    }
    setShowEditModal(false);
  };

  return (
    <div className="py-6 sm:py-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Curved Header & Cover Card */}
      <div className="relative rounded-3xl overflow-hidden bg-neutral-900 border border-white/10 shadow-2xl">
        <div className="h-44 sm:h-56 w-full relative">
          <img
            src={donor.coverUrl || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&auto=format&fit=crop&q=80'}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090C12] via-[#090C12]/60 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isOwner && onOpenDashboard && (
              <button
                onClick={onOpenDashboard}
                className="btn-tactile px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Portal Dashboard</span>
              </button>
            )}
            <button
              onClick={() => setShowShareModal(true)}
              className="btn-tactile px-3.5 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Profile</span>
            </button>
          </div>
        </div>

        <div className="px-6 pb-6 pt-0 relative -mt-16 sm:-mt-20">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <div className="relative">
                <img
                  src={donor.avatarUrl}
                  alt={donor.fullName}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover ring-4 ring-[#090C12] shadow-2xl"
                />
                <div className="absolute -bottom-2 -right-2 px-3 py-1 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white font-black text-sm tracking-wider shadow-lg shadow-red-700/40 border-2 border-[#090C12]">
                  {donor.bloodGroup}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{donor.fullName}</h1>
                  {donor.isVerifiedDonor ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase"
                      title="Verified by Sondhani Admin Desk"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase"
                      title="Pending verification by Admin or Super Admin"
                    >
                      <span>Pending Verification</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-neutral-300 mt-1 flex-wrap">
                  <span className="font-semibold text-red-400">{donor.batch}</span>
                  <span className="text-neutral-500">•</span>
                  <span className="flex items-center gap-1 text-neutral-400">
                    <MapPin className="w-3 h-3 text-neutral-500" />
                    <span>{donor.districtArea}</span>
                  </span>
                  <span className="text-neutral-500">•</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 text-[10px] uppercase">
                    {donor.achievements.length > 0
                      ? donor.achievements[donor.achievements.length - 1].name
                      : 'REGISTERED DONOR'}
                  </span>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-center">
                {onUpdateProfile && (
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="btn-tactile px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs border border-white/15 flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit &amp; Privacy</span>
                  </button>
                )}
                <button
                  onClick={onOpenRecordDonation}
                  className="btn-tactile px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 text-white font-bold text-xs shadow-lg shadow-red-700/30 flex items-center gap-1.5"
                >
                  <Droplet className="w-3.5 h-3.5 fill-white" />
                  <span>Record Donation</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-center">
            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-white tabular-nums">{donor.donationCount}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Verified Donations
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-purple-400 tabular-nums">{certificates.length}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Official Certificates
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-amber-400 tabular-nums">{donor.achievements.length}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Badges Unlocked
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="flex items-center justify-center gap-1.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isAvailable
                      ? 'bg-emerald-400 animate-pulse'
                      : donor.availabilityStatus === 'inactive'
                      ? 'bg-neutral-400'
                      : 'bg-amber-400'
                  }`}
                />
                <span
                  className={`text-sm font-bold ${
                    isAvailable
                      ? 'text-emerald-400'
                      : donor.availabilityStatus === 'inactive'
                      ? 'text-neutral-300'
                      : 'text-amber-400'
                  }`}
                >
                  {isAvailable ? 'AVAILABLE' : donor.availabilityStatus === 'inactive' ? 'PAUSED' : 'COOLDOWN'}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Status
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'donations', label: `Donation History (${donationHistory.length})` },
          { id: 'achievements', label: `Achievements (${donor.achievements.length})` },
          { id: 'certificates', label: `Certificates (${certificates.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as typeof activeSection)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeSection === tab.id
                ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-300">
                <Clock className="w-4 h-4 text-red-400" />
                <span>Next Estimated Eligibility</span>
              </div>
              <p className="text-lg font-black text-white tabular-nums">{donor.estimatedNextEligibility}</p>
              <p className="text-[11px] text-neutral-400 leading-normal max-w-xl">
                Notice: Software eligibility calculations are informational estimates based on the standard 90-day interval. Actual medical clearance is established by donor health screening on the day of donation.
              </p>
            </div>
            <EligibilityCooldownRing donor={donor} />
          </div>

          {donor.bio && (
            <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10 space-y-2">
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                SZMC Donor Identity &amp; Statement
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed italic">
                &ldquo;{donor.bio}&rdquo;
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Official Verifiable Certificates
              </h3>
              <button
                onClick={() => setActiveSection('certificates')}
                className="text-xs text-red-400 hover:underline flex items-center gap-1"
              >
                <span>View All ({certificates.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {certificates.length === 0 ? (
              <div className="p-6 rounded-2xl bg-neutral-900/40 border border-white/10 text-xs text-neutral-400 text-center">
                No official certificates issued yet. Certificates are automatically generated upon donation verification.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certificates.slice(0, 2).map((cert) => (
                  <div
                    key={cert.id}
                    onClick={() => onOpenCertificate(cert)}
                    className="p-4 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-purple-950/30 border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer group shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 text-purple-300">
                        <Award className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400 bg-neutral-950 px-2 py-0.5 rounded border border-white/10">
                        {cert.id}
                      </span>
                    </div>
                    <h4 className="font-black text-sm text-white group-hover:text-purple-300 transition-colors">
                      {cert.achievementName}
                    </h4>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Recognizing {cert.verifiedDonationCount} verified blood donations
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-3 pt-3 border-t border-white/5">
                      <span>Issued: {cert.issueDate}</span>
                      <span className="text-purple-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                        <span>Inspect Certificate</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DONATIONS TIMELINE */}
      {activeSection === 'donations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Verified Donation Timeline
            </h3>
            <span className="text-xs text-neutral-500">
              Only authorized Sondhani verifications count toward official milestones.
            </span>
          </div>

          {donationHistory.length === 0 ? (
            <div className="p-8 rounded-2xl bg-neutral-900/40 border border-white/10 text-center text-xs text-neutral-400">
              No donation history recorded for this donor profile yet.
            </div>
          ) : (
            <div className="space-y-3">
              {donationHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 rounded-2xl bg-neutral-900/60 border border-white/10 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400 flex items-center justify-center font-black text-xs shrink-0">
                      #{String(item.donationNumber).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-white">Donation #{item.donationNumber}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                            item.status === 'verified'
                              ? 'bg-emerald-950/60 border-emerald-800/40 text-emerald-400'
                              : item.status === 'rejected'
                              ? 'bg-rose-950/60 border-rose-800/40 text-rose-400'
                              : 'bg-amber-950/60 border-amber-800/40 text-amber-300'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span className="uppercase">{item.status}</span>
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-neutral-500" />
                        <span>{item.location}</span>
                      </p>
                      {item.verificationNotes && (
                        <p className="text-xs text-neutral-300 italic mt-1.5">
                          &ldquo;{item.verificationNotes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-white/5 shrink-0 text-xs">
                    <div className="font-bold text-white flex items-center sm:justify-end gap-1">
                      <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{item.date}</span>
                    </div>
                    <div className="text-neutral-400 text-[11px] mt-0.5">
                      Verified by:{' '}
                      <span className="text-neutral-300 font-medium">{item.verifiedBy || 'Sondhani Desk'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ACHIEVEMENTS */}
      {activeSection === 'achievements' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Official Sondhani Milestone Roadmap
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Badges automatically unlock as verified donations reach each milestone tier.
              </p>
            </div>
            <span className="text-xs font-bold text-amber-400 tabular-nums">
              {donor.achievements.length} / {SYSTEM_ACHIEVEMENTS.length} Unlocked
            </span>
          </div>

          {/* Next Milestone Progress Strip */}
          <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900/80 border border-amber-500/20 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">
                {nextMilestone
                  ? `Next Tier: ${nextMilestone.name}`
                  : 'Highest Honour Tier Reached — Sondhani Legend'}
              </span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {nextMilestone
                  ? `${donor.donationCount} / ${nextMilestone.threshold} donations`
                  : `${donor.donationCount} verified`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-neutral-950 overflow-hidden border border-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-red-500 to-rose-500 transition-[width] duration-700 ease-out"
                style={{ width: `${milestoneProgressPct}%` }}
              />
            </div>
            {nextMilestone && (
              <p className="text-[11px] text-neutral-400 tabular-nums">
                {Math.max(1, nextMilestone.threshold - donor.donationCount)} more verified donation
                {nextMilestone.threshold - donor.donationCount === 1 ? '' : 's'} to unlock {nextMilestone.name}.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SYSTEM_ACHIEVEMENTS.map((tier) => {
              const unlocked = unlockedIds.has(tier.id) || donor.donationCount >= tier.threshold;
              const progressRatio = Math.min(100, Math.round((donor.donationCount / tier.threshold) * 100));
              return (
                <div
                  key={tier.id}
                  className={`p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 ${
                    unlocked
                      ? 'bg-neutral-900/80 border-amber-500/25 hover:border-amber-500/50 hover:-translate-y-0.5'
                      : 'bg-neutral-900/40 border-white/5 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl border shrink-0 ${
                      unlocked
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        : 'bg-neutral-950 border-white/10 text-neutral-500'
                    }`}
                  >
                    {unlocked ? <Award className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="font-black text-sm text-white">{tier.name}</h4>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          unlocked
                            ? 'bg-amber-950 text-amber-400'
                            : 'bg-neutral-950 text-neutral-400'
                        }`}
                      >
                        {tier.rarity}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed mb-2">{tier.description}</p>
                    {!unlocked && (
                      <div className="h-1.5 rounded-full bg-neutral-950 overflow-hidden mb-2">
                        <div
                          className="h-full rounded-full bg-red-500/70 transition-[width] duration-500"
                          style={{ width: `${progressRatio}%` }}
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 tabular-nums">
                      <span>Target: {tier.threshold} Donations</span>
                      {unlocked ? (
                        <span className="text-emerald-400 font-semibold">✓ Unlocked</span>
                      ) : (
                        <span className="text-neutral-400">
                          {donor.donationCount}/{tier.threshold}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CERTIFICATES */}
      {activeSection === 'certificates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Issued Certificates of Honour
            </h3>
            <span className="text-xs text-neutral-500">
              Click any certificate to inspect, verify, or download.
            </span>
          </div>

          {certificates.length === 0 ? (
            <div className="p-8 rounded-2xl bg-neutral-900/40 border border-white/10 text-center text-xs text-neutral-400">
              No certificates issued for this donor yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  onClick={() => onOpenCertificate(cert)}
                  className="p-5 rounded-2xl bg-gradient-to-br from-[#0E121B] via-neutral-900 to-purple-950/40 border border-purple-500/30 hover:border-purple-500/60 transition-all cursor-pointer group shadow-xl"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-purple-400" />
                      <span className="font-bold text-sm text-white group-hover:text-purple-300">
                        {cert.achievementName}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/50">
                      {cert.id}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed mb-3">
                    In recognition of completing <strong className="text-white">{cert.verifiedDonationCount} verified donations</strong> for Shaheed Ziaur Rahman Medical College patients.
                  </p>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-white/5">
                    <span className="text-neutral-400">Issued: {cert.issueDate}</span>
                    <span className="text-purple-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>View Certificate</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Share Profile Modal */}
      {showShareModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowShareModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-[#0F1420] border border-white/20 p-6 shadow-2xl space-y-4 text-center animate-scale-up">
            <h3 className="font-bold text-lg text-white">Share Your Digital Identity</h3>
            <p className="text-xs text-neutral-400">
              Share your permanent SZMC donor passport link with classmates and patients.
            </p>

            <div className="p-4 rounded-2xl bg-neutral-950 border border-red-500/30 text-left space-y-2">
              <div className="flex items-center gap-3">
                <img
                  src={donor.avatarUrl}
                  alt={donor.fullName}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-red-500/40"
                />
                <div>
                  <h4 className="font-black text-sm text-white">{donor.fullName}</h4>
                  <p className="text-xs text-red-400 font-semibold">
                    {donor.bloodGroup} • {donor.batch}
                  </p>
                </div>
              </div>
              <p className="text-xs text-neutral-300 pt-2 border-t border-white/5">
                &ldquo;Completed {donor.donationCount} verified blood donations with Sondhani SZMC Bogura.&rdquo;
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="btn-tactile flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-700/30"
              >
                {copied ? 'Link Copied!' : 'Copy Share Link'}
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="btn-tactile px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs border border-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile & Privacy Modal */}
      {showEditModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in"
        >
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0F1420] border border-white/20 p-6 sm:p-7 shadow-2xl space-y-4 my-auto animate-scale-up">
            <button
              onClick={() => setShowEditModal(false)}
              className="btn-tactile absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-lg text-white">Edit Donor Profile &amp; Privacy</h3>

            {editError && (
              <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">SZMC Batch / Year</label>
                  <input
                    type="text"
                    required
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Hostel / District Area</label>
                  <input
                    type="text"
                    required
                    value={districtArea}
                    onChange={(e) => setDistrictArea(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Availability</label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  >
                    <option value="available">Available</option>
                    <option value="ineligible">Cooldown</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Directory Visibility</label>
                  <select
                    value={privacyLevel}
                    onChange={(e) => setPrivacyLevel(e.target.value as PrivacyLevel)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  >
                    <option value="public">Public Directory</option>
                    <option value="limited">Limited (Area Masked)</option>
                    <option value="private">Private (Hidden)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-neutral-300 mb-1">Contact Preference</label>
                  <select
                    value={contactPreference}
                    onChange={(e) => setContactPreference(e.target.value as ContactPreference)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                  >
                    <option value="allow_request">Allow Requests</option>
                    <option value="hide_contact">Hide Contact</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-2xl bg-neutral-950/70 border border-white/10">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarUrl || donor.avatarUrl}
                    alt="Avatar preview"
                    className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/20 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="font-semibold text-neutral-300">Profile Photo</div>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white">
                      {uploadingAvatar ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 text-red-400" />
                      )}
                      <span>{uploadingAvatar ? 'Uploading...' : 'Change Avatar'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        disabled={uploadingAvatar}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setEditError(null);
                          setUploadingAvatar(true);
                          try {
                            const uploaded = await uploadMediaFile(file, 'avatar');
                            setAvatarUrl(uploaded.url);
                          } catch (err: any) {
                            setEditError(err?.message || 'Failed to upload avatar.');
                          } finally {
                            setUploadingAvatar(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src={
                      coverUrl ||
                      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&auto=format&fit=crop&q=80'
                    }
                    alt="Cover preview"
                    className="w-16 h-12 rounded-xl object-cover ring-1 ring-white/20 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="font-semibold text-neutral-300">Cover Banner</div>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white">
                      {uploadingCover ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 text-red-400" />
                      )}
                      <span>{uploadingCover ? 'Uploading...' : 'Change Cover'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={uploadingCover}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setEditError(null);
                          setUploadingCover(true);
                          try {
                            const uploaded = await uploadMediaFile(file, 'cover');
                            setCoverUrl(uploaded.url);
                          } catch (err: any) {
                            setEditError(err?.message || 'Failed to upload cover photo.');
                          } finally {
                            setUploadingCover(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-300 mb-1">Bio / Statement</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
