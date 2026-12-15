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
import { formatCompactBatch } from '../../utils/bloodUtils';
import { DonorAvatar } from '../common/DonorAvatar';

interface DonorProfileViewProps {
  donor: Donor;
  donationHistory: DonationRecord[];
  certificates: Certificate[];
  onOpenCertificate: (cert: Certificate) => void;
  onOpenRecordDonation: () => void;
  onOpenDashboard?: () => void;
  onUpdateProfile?: (updates: Partial<Donor>) => Promise<{ ok: boolean; error?: string }>;
  accessToken?: string | null;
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
  accessToken,
  isOwner = false,
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'donations' | 'achievements' | 'certificates'>('overview');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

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
    setCoverFailed(false);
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

  const fieldInputClass =
    'w-full px-3 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]';

  return (
    <div className="py-6 sm:py-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Editorial Medical Passport Header */}
      <div className="relative rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33]">
        <div
          className="h-36 sm:h-48 w-full relative"
          style={{
            background: 'linear-gradient(135deg, #4B1020 0%, #761D32 58%, #202A29 100%)',
          }}
        >
          {donor.coverUrl && !coverFailed && (
            <img
              src={donor.coverUrl}
              alt="Cover"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isOwner && onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#202A29] text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#761D32]" />
                <span className="hidden sm:inline">Portal Dashboard</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#202A29] text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#761D32]" />
              <span>Share Profile</span>
            </button>
          </div>
        </div>

        <div className="px-6 pb-6 pt-0 relative -mt-14 sm:-mt-16">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <div className="relative">
                {donor.isVerifiedDonor ? (
                  <div className="relative">
                    <span aria-hidden="true" className="verified-pro-aura">
                      <span className="verified-pro-ring-spinner" />
                    </span>
                    <div className="verified-pro-ring shadow-[0_0_24px_rgba(66,133,244,0.42)]">
                      <span aria-hidden="true" className="verified-pro-ring-spinner" />
                      <DonorAvatar
                        src={donor.avatarUrl}
                        name={donor.fullName}
                        className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-[#FFFFFF] dark:border-[#12171E] shadow-md"
                        textClassName="text-2xl"
                      />
                    </div>
                  </div>
                ) : (
                  <DonorAvatar
                    src={donor.avatarUrl}
                    name={donor.fullName}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-[#FFFFFF] dark:border-[#12171E] shadow-md"
                    textClassName="text-2xl"
                  />
                )}
                <div className="absolute -bottom-1 -right-1 z-20 px-2.5 py-1 rounded-full bg-[#761D32] text-white font-mono font-bold text-xs tracking-wider border-2 border-[#FFFFFF] dark:border-[#12171E] shadow-sm">
                  {donor.bloodGroup}
                </div>
              </div>

              <div className="pt-2 sm:pt-0">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    {donor.fullName}
                  </h1>
                  {donor.isVerifiedDonor ? (
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]"
                      title="Verified by Sondhani Admin Desk"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px] text-[#3B82F6]">
                        <path
                          fill="currentColor"
                          d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                        />
                        <path
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8.8 12.2L11 14.4L15.6 9.8"
                        />
                      </svg>
                      <span>Verified Donor</span>
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3]"
                      title="Standard Registered Member — Pending Admin Verification"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[18px] h-[18px]">
                        <path
                          fill="#FFFFFF"
                          stroke="#CBD5E1"
                          strokeWidth="1.2"
                          d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                        />
                        <path
                          fill="none"
                          stroke="#64748B"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M8.8 12.2L11 14.4L15.6 9.8"
                        />
                      </svg>
                      <span>Registered Member</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-1 flex-wrap">
                  <span className="font-semibold text-[#761D32] dark:text-[#F4A5B5]">{formatCompactBatch(donor.batch)}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{donor.districtArea}</span>
                  </span>
                  <span>·</span>
                  <span className="font-mono text-[11px] font-semibold uppercase text-[#92621A] dark:text-[#FBBF24]">
                    {donor.achievements.length > 0
                      ? donor.achievements[donor.achievements.length - 1].name
                      : 'Registered Donor'}
                  </span>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-center">
                {onUpdateProfile && (
                  <button
                    type="button"
                    onClick={() => setShowEditModal(true)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-xs border border-[#E2DDD5] dark:border-[#232B33] flex items-center gap-1.5 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit &amp; Privacy</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenRecordDonation}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Droplet className="w-3.5 h-3.5 fill-white" />
                  <span>Record Donation</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[#E2DDD5] dark:border-[#232B33] text-center">
            <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33]">
              <div className="font-display text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {donor.donationCount}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mt-0.5">
                Verified Donations
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33]">
              <div className="font-display text-2xl font-bold text-[#761D32] dark:text-[#F4A5B5] tabular-nums">
                {certificates.length}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mt-0.5">
                Official Certificates
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33]">
              <div className="font-display text-2xl font-bold text-[#92621A] dark:text-[#FBBF24] tabular-nums">
                {donor.achievements.length}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mt-0.5">
                Badges Unlocked
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] flex flex-col justify-center">
              <div className="flex items-center justify-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAvailable
                      ? 'bg-[#3B6B58] dark:bg-[#8CA69A]'
                      : donor.availabilityStatus === 'inactive'
                      ? 'bg-[#525E5C]'
                      : 'bg-[#D97706]'
                  }`}
                />
                <span
                  className={`text-sm font-bold ${
                    isAvailable
                      ? 'text-[#234036] dark:text-[#A3D1BD]'
                      : donor.availabilityStatus === 'inactive'
                      ? 'text-[#525E5C] dark:text-[#9BA6A3]'
                      : 'text-[#92621A] dark:text-[#FBBF24]'
                  }`}
                >
                  {isAvailable ? 'AVAILABLE' : donor.availabilityStatus === 'inactive' ? 'PAUSED' : 'COOLDOWN'}
                </span>
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-wider mt-1">
                Status
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2DDD5] dark:border-[#232B33] pb-2.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'donations', label: `Donation History (${donationHistory.length})` },
          { id: 'achievements', label: `Achievements (${donor.achievements.length})` },
          { id: 'certificates', label: `Certificates (${certificates.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id as typeof activeSection)}
            className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              activeSection === tab.id
                ? 'bg-[#761D32] text-white'
                : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#525E5C] dark:text-[#9BA6A3]">
                <Clock className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
                <span>Next Estimated Eligibility</span>
              </div>
              <p className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {donor.estimatedNextEligibility}
              </p>
              <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed max-w-xl">
                Notice: Software eligibility calculations are informational estimates based on the standard 90-day interval. Actual medical clearance is established by donor health screening on the day of donation.
              </p>
            </div>
            <EligibilityCooldownRing donor={donor} />
          </div>

          {donor.bio && (
            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-2">
              <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                SZMC Donor Identity &amp; Statement
              </h3>
              <p className="text-xs sm:text-sm text-[#202A29] dark:text-[#F4F2ED] leading-relaxed italic">
                &ldquo;{donor.bio}&rdquo;
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                Official Verifiable Certificates
              </h3>
              <button
                type="button"
                onClick={() => setActiveSection('certificates')}
                className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1"
              >
                <span>View All ({certificates.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {certificates.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-xs text-[#525E5C] dark:text-[#9BA6A3] text-center">
                No official certificates issued yet. Certificates are automatically generated upon donation verification.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certificates.slice(0, 2).map((cert) => (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => onOpenCertificate(cert)}
                    className="text-left p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="p-2.5 rounded-xl bg-[#761D32]/10 dark:bg-[#9E2843]/20 text-[#761D32] dark:text-[#F4A5B5]">
                        <Award className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-[#525E5C] dark:text-[#9BA6A3] bg-[#F7F5F1] dark:bg-[#0B0E11] px-2 py-0.5 rounded border border-[#E2DDD5] dark:border-[#232B33]">
                        {cert.id}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED] group-hover:text-[#761D32] dark:group-hover:text-[#F4A5B5] transition-colors">
                      {cert.achievementName}
                    </h4>
                    <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                      Recognizing {cert.verifiedDonationCount} verified blood donations
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#525E5C] dark:text-[#9BA6A3] mt-3 pt-3 border-t border-[#E2DDD5] dark:border-[#232B33]">
                      <span>Issued: {cert.issueDate}</span>
                      <span className="text-[#761D32] dark:text-[#F4A5B5] font-semibold flex items-center gap-1">
                        <span>Inspect Certificate</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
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
            <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Verified Donation Timeline
            </h3>
            <span className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Only authorized Sondhani verifications count toward official milestones.
            </span>
          </div>

          {donationHistory.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              No donation history recorded for this donor profile yet.
            </div>
          ) : (
            <div className="space-y-3">
              {donationHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#761D32]/10 dark:bg-[#9E2843]/20 text-[#761D32] dark:text-[#F4A5B5] flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      #{String(item.donationNumber).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">
                          Donation #{item.donationNumber}
                        </h4>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase ${
                            item.status === 'verified'
                              ? 'text-[#234036] dark:text-[#A3D1BD]'
                              : item.status === 'rejected'
                              ? 'text-[#B92F45] dark:text-[#F87171]'
                              : 'text-[#92621A] dark:text-[#FBBF24]'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{item.status}</span>
                        </span>
                      </div>
                      <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3" />
                        <span>{item.location}</span>
                      </p>
                      {item.verificationNotes && (
                        <p className="text-xs text-[#202A29] dark:text-[#F4F2ED] italic mt-1.5">
                          &ldquo;{item.verificationNotes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-[#E2DDD5] dark:border-[#232B33] shrink-0 text-xs">
                    <div className="font-semibold text-[#202A29] dark:text-[#F4F2ED] flex items-center sm:justify-end gap-1 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#525E5C] dark:text-[#9BA6A3]" />
                      <span>{item.date}</span>
                    </div>
                    <div className="text-[#525E5C] dark:text-[#9BA6A3] text-[11px] mt-0.5">
                      Verified by:{' '}
                      <span className="text-[#202A29] dark:text-[#F4F2ED] font-medium">
                        {item.verifiedBy || 'Sondhani Desk'}
                      </span>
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
              <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                Official Sondhani Milestone Roadmap
              </h3>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Badges automatically unlock as verified donations reach each milestone tier.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-[#92621A] dark:text-[#FBBF24] tabular-nums">
              {donor.achievements.length} / {SYSTEM_ACHIEVEMENTS.length} Unlocked
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                {nextMilestone
                  ? `Next Tier: ${nextMilestone.name}`
                  : 'Highest Honour Tier Reached — Sondhani Legend'}
              </span>
              <span className="font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] tabular-nums">
                {nextMilestone
                  ? `${donor.donationCount} / ${nextMilestone.threshold} donations`
                  : `${donor.donationCount} verified`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#761D32] dark:bg-[#F4A5B5] transition-[width] duration-700 ease-out"
                style={{ width: `${milestoneProgressPct}%` }}
              />
            </div>
            {nextMilestone && (
              <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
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
                  className={`p-5 rounded-2xl border flex items-start gap-4 transition-colors ${
                    unlocked
                      ? 'bg-[#FFFFFF] dark:bg-[#12171E] border-[#92621A]/35 dark:border-[#FBBF24]/30'
                      : 'bg-[#F7F5F1] dark:bg-[#0B0E11] border-[#E2DDD5] dark:border-[#232B33] opacity-80'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl border shrink-0 ${
                      unlocked
                        ? 'bg-[#92621A]/10 border-[#92621A]/25 text-[#92621A] dark:text-[#FBBF24]'
                        : 'bg-[#EFECE5] dark:bg-[#192029] border-[#E2DDD5] dark:border-[#232B33] text-[#525E5C] dark:text-[#9BA6A3]'
                    }`}
                  >
                    {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="font-display font-bold text-sm text-[#202A29] dark:text-[#F4F2ED]">
                        {tier.name}
                      </h4>
                      <span
                        className={`text-[10px] font-mono font-bold uppercase ${
                          unlocked ? 'text-[#92621A] dark:text-[#FBBF24]' : 'text-[#525E5C] dark:text-[#9BA6A3]'
                        }`}
                      >
                        · {tier.rarity}
                      </span>
                    </div>
                    <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed mb-2">
                      {tier.description}
                    </p>
                    {!unlocked && (
                      <div className="h-1.5 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden mb-2">
                        <div
                          className="h-full rounded-full bg-[#761D32]/75 transition-[width] duration-500"
                          style={{ width: `${progressRatio}%` }}
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                      <span>Target: {tier.threshold} Donations</span>
                      {unlocked ? (
                        <span className="text-[#234036] dark:text-[#A3D1BD] font-semibold">Unlocked</span>
                      ) : (
                        <span className="font-mono">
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
            <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Issued Certificates of Honour
            </h3>
            <span className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Click any certificate to inspect, verify, or download.
            </span>
          </div>

          {certificates.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              No certificates issued for this donor yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => onOpenCertificate(cert)}
                  className="text-left p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
                      <span className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED] group-hover:text-[#761D32] dark:group-hover:text-[#F4A5B5]">
                        {cert.achievementName}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#525E5C] dark:text-[#9BA6A3] bg-[#F7F5F1] dark:bg-[#0B0E11] px-2 py-0.5 rounded border border-[#E2DDD5] dark:border-[#232B33]">
                      {cert.id}
                    </span>
                  </div>

                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed mb-3">
                    In recognition of completing{' '}
                    <strong className="text-[#202A29] dark:text-[#F4F2ED]">
                      {cert.verifiedDonationCount} verified donations
                    </strong>{' '}
                    for Shaheed Ziaur Rahman Medical College patients.
                  </p>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-[#E2DDD5] dark:border-[#232B33]">
                    <span className="text-[#525E5C] dark:text-[#9BA6A3]">Issued: {cert.issueDate}</span>
                    <span className="text-[#761D32] dark:text-[#F4A5B5] font-semibold flex items-center gap-1">
                      <span>View Certificate</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
        >
          <div className="relative w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 shadow-xl space-y-4 text-center animate-scale-up">
            <h3 className="font-display font-bold text-lg text-[#202A29] dark:text-[#F4F2ED]">
              Share Your Digital Identity
            </h3>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Share your permanent SZMC donor passport link with classmates and patients.
            </p>

            <div className="p-4 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-left space-y-2">
              <div className="flex items-center gap-3">
                <DonorAvatar src={donor.avatarUrl} name={donor.fullName} className="w-12 h-12 rounded-xl" />
                <div>
                  <h4 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">{donor.fullName}</h4>
                  <p className="text-xs text-[#761D32] dark:text-[#F4A5B5] font-mono font-semibold">
                    {donor.bloodGroup} · {formatCompactBatch(donor.batch)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] pt-2 border-t border-[#E2DDD5] dark:border-[#232B33]">
                &ldquo;Completed {donor.donationCount} verified blood donations with Sondhani SZMC Bogura.&rdquo;
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[40px] flex-1 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs transition-colors"
              >
                {copied ? 'Link Copied!' : 'Copy Share Link'}
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="min-h-[40px] px-4 py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-xs border border-[#E2DDD5] dark:border-[#232B33]"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 overflow-y-auto animate-fade-in"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-7 shadow-xl space-y-4 my-auto animate-scale-up">
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-bold text-lg text-[#202A29] dark:text-[#F4F2ED]">
              Edit Donor Profile &amp; Privacy
            </h3>

            {editError && (
              <div className="p-3 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD]">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={fieldInputClass}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">SZMC Batch / Year</label>
                  <input
                    type="text"
                    required
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. Z-34"
                    className={fieldInputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Hostel / District Area</label>
                  <input
                    type="text"
                    required
                    value={districtArea}
                    onChange={(e) => setDistrictArea(e.target.value)}
                    className={fieldInputClass}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className={fieldInputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Availability</label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                    className={fieldInputClass}
                  >
                    <option value="available">Available</option>
                    <option value="ineligible">Cooldown</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Directory Visibility</label>
                  <select
                    value={privacyLevel}
                    onChange={(e) => setPrivacyLevel(e.target.value as PrivacyLevel)}
                    className={fieldInputClass}
                  >
                    <option value="public">Public Directory</option>
                    <option value="limited">Limited (Area Masked)</option>
                    <option value="private">Private (Hidden)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Contact Preference</label>
                  <select
                    value={contactPreference}
                    onChange={(e) => setContactPreference(e.target.value as ContactPreference)}
                    className={fieldInputClass}
                  >
                    <option value="allow_request">Allow Requests</option>
                    <option value="hide_contact">Hide Contact</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33]">
                <div className="flex items-center gap-3">
                  <DonorAvatar
                    src={avatarUrl || donor.avatarUrl}
                    name={fullName || donor.fullName}
                    className="w-12 h-12 rounded-xl"
                  />
                  <div className="space-y-1">
                    <div className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">Profile Photo</div>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[11px] font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                      {uploadingAvatar ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 text-[#761D32] dark:text-[#F4A5B5]" />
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
                            const uploaded = await uploadMediaFile(file, 'avatar', accessToken);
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
                  <div
                    className="w-16 h-12 rounded-xl overflow-hidden border border-[#E2DDD5] dark:border-[#232B33] shrink-0"
                    style={{ background: 'linear-gradient(135deg, #4B1020 0%, #761D32 100%)' }}
                  >
                    {coverUrl && <img src={coverUrl} alt="Cover preview" className="w-full h-full object-cover" />}
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">Cover Banner</div>
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[11px] font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                      {uploadingCover ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3 text-[#761D32] dark:text-[#F4A5B5]" />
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
                            const uploaded = await uploadMediaFile(file, 'cover', accessToken);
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
                <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Bio / Statement</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className={fieldInputClass}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold flex items-center gap-1.5"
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
