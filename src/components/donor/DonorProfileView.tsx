import React, { useEffect, useMemo, useState } from 'react';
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
  UserPlus,
  UserCheck,
  Phone,
  Search,
  Play,
  Heart,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import {
  AvailabilityStatus,
  Certificate,
  CommunityPost,
  ContactPreference,
  DonationRecord,
  Donor,
  PrivacyLevel,
} from '../../types';
import { SYSTEM_ACHIEVEMENTS } from '../../data/mockData';
import { EligibilityCooldownRing } from './EligibilityCooldownRing';
import { uploadMediaFile } from '../../utils/uploadImage';
import { formatCompactBatch } from '../../utils/bloodUtils';
import { getRoleLabel } from '../../utils/rolePermissions';
import { buildFacebookSharerUrl, formatCompactCount } from '../../utils/youtubeUtils';
import { DonorAvatar } from '../common/DonorAvatar';
import {
  ProfileAboutSettingsTab,
  ProfileActivityTab,
  ProfileCompatibilityCard,
  ProfileCompletenessCard,
  ProfileContactPrivacyCard,
} from './DonorProfileSections';

interface DonorProfileViewProps {
  donor: Donor;
  donationHistory: DonationRecord[];
  certificates: Certificate[];
  posts?: CommunityPost[];
  featuredVideos?: CommunityPost[];
  followerCount?: number;
  isFollowing?: boolean;
  onToggleFollow?: () => void;
  onContactDonor?: () => void;
  onOpenPost?: (postId: string) => void;
  onPlayVideoStory?: (story: CommunityPost) => void;
  onNavigateTab?: (tab: string) => void;
  onOpenCertificate: (cert: Certificate) => void;
  onOpenRecordDonation: () => void;
  onOpenDashboard?: () => void;
  onUpdateProfile?: (updates: Partial<Donor>) => Promise<{ ok: boolean; error?: string }>;
  accessToken?: string | null;
  isOwner?: boolean;
}

type ProfileTabId =
  | 'overview'
  | 'activity'
  | 'donations'
  | 'achievements'
  | 'certificates'
  | 'about';

export const DonorProfileView: React.FC<DonorProfileViewProps> = ({
  donor,
  donationHistory,
  certificates,
  posts = [],
  featuredVideos = [],
  followerCount = 0,
  isFollowing = false,
  onToggleFollow,
  onContactDonor,
  onOpenPost,
  onPlayVideoStory,
  onNavigateTab,
  onOpenCertificate,
  onOpenRecordDonation,
  onOpenDashboard,
  onUpdateProfile,
  accessToken,
  isOwner = false,
}) => {
  const [activeSection, setActiveSection] = useState<ProfileTabId>('overview');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  // Donations filter state
  const [donationSearch, setDonationSearch] = useState('');
  const [donationStatusFilter, setDonationStatusFilter] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all');

  // Edit profile state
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
  const roleLabel = getRoleLabel(donor.role);
  const showRoleMeta = donor.role && donor.role !== 'donor';
  const canVisitorContact =
    !isOwner &&
    Boolean(onContactDonor) &&
    donor.privacyLevel === 'public' &&
    donor.contactPreference === 'allow_request';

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

  const regularPosts = useMemo(
    () => posts.filter((p) => p.postType !== 'video_story'),
    [posts]
  );

  const activityTotalCount = regularPosts.length + featuredVideos.length;

  const filteredDonations = useMemo(() => {
    const q = donationSearch.trim().toLowerCase();
    return donationHistory.filter((item) => {
      if (donationStatusFilter !== 'all' && item.status !== donationStatusFilter) return false;
      if (!q) return true;
      return (
        item.location.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        (item.verifiedBy || '').toLowerCase().includes(q) ||
        (item.verificationNotes || '').toLowerCase().includes(q) ||
        String(item.donationNumber).includes(q)
      );
    });
  }, [donationHistory, donationSearch, donationStatusFilter]);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?donor=${encodeURIComponent(donor.id)}`
      : `https://sondhani.org/?donor=${encodeURIComponent(donor.id)}`;

  const handleCopyLink = async () => {
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyDonorId = async () => {
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(donor.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    if (!fullName.trim()) {
      setEditError('Full name is required.');
      return;
    }
    setEditError(null);
    setSaving(true);
    const res = await onUpdateProfile({
      fullName: fullName.trim(),
      batch: batch.trim(),
      districtArea: districtArea.trim(),
      phoneNumber: phoneNumber.trim(),
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim(),
      coverUrl: coverUrl.trim() || '',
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

  const statusToneClass = isAvailable
    ? 'text-[#234036] dark:text-[#A3D1BD]'
    : donor.availabilityStatus === 'inactive'
    ? 'text-[#525E5C] dark:text-[#9BA6A3]'
    : 'text-[#92621A] dark:text-[#FBBF24]';

  const statusLabel = isAvailable
    ? 'Available'
    : donor.availabilityStatus === 'inactive'
    ? 'Paused'
    : 'In Cooldown';

  const tabs: Array<{ id: ProfileTabId; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'activity', label: `Activity (${activityTotalCount})` },
    { id: 'donations', label: `Donations (${donationHistory.length})` },
    { id: 'achievements', label: `Achievements (${donor.achievements.length})` },
    { id: 'certificates', label: `Certificates (${certificates.length})` },
    { id: 'about', label: isOwner ? 'About & Privacy' : 'About' },
  ];

  return (
    <div className="py-5 sm:py-8 max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Flagship Editorial Medical Passport Header */}
      <section className="relative rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33]">
        <div
          className="h-40 sm:h-52 w-full relative"
          style={{
            background: 'linear-gradient(135deg, #3D0C19 0%, #761D32 52%, #1E2528 100%)',
          }}
        >
          {donor.coverUrl && !coverFailed && (
            <img
              src={donor.coverUrl}
              alt={`${donor.fullName} cover banner`}
              referrerPolicy="no-referrer"
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

          {/* Top-right utility actions */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isOwner && onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#202A29] text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#761D32]" />
                <span className="hidden sm:inline">Portal Dashboard</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#202A29] text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#761D32]" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <div className="px-5 sm:px-7 pb-6 pt-0 relative -mt-14 sm:-mt-16">
          <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-5 text-center sm:text-left min-w-0">
              {/* Avatar with Sondhani Logo default + Blood Group Seal */}
              <div className="relative shrink-0">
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
                      />
                    </div>
                  </div>
                ) : (
                  <DonorAvatar
                    src={donor.avatarUrl}
                    name={donor.fullName}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-[#FFFFFF] dark:border-[#12171E] shadow-md"
                  />
                )}
                <div
                  title={`Blood group ${donor.bloodGroup}`}
                  className="absolute -bottom-1 -right-1 z-20 px-2.5 py-1 rounded-full bg-[#761D32] text-white font-mono font-bold text-xs tracking-wider border-2 border-[#FFFFFF] dark:border-[#12171E] shadow-sm"
                >
                  {donor.bloodGroup}
                </div>
              </div>

              {/* Name & clean unboxed metadata */}
              <div className="pt-1 sm:pt-0 min-w-0 space-y-1.5">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A29] dark:text-[#F4F2ED] tracking-tight">
                    {donor.fullName}
                  </h1>
                  {donor.isVerifiedDonor ? (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]"
                      title="Verified by Sondhani Admin Desk"
                    >
                      <CheckCircle2 className="w-4 h-4 fill-[#2563EB]/12" />
                      <span>Verified Donor</span>
                    </span>
                  ) : (
                    <span
                      className="text-xs font-medium text-[#525E5C] dark:text-[#9BA6A3]"
                      title="Standard Registered Member — Pending Admin Verification"
                    >
                      Registered Member
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-xs text-[#525E5C] dark:text-[#9BA6A3] flex-wrap">
                  <span className="font-semibold text-[#761D32] dark:text-[#F4A5B5]">
                    {formatCompactBatch(donor.batch)}
                  </span>
                  {showRoleMeta && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#202A29] dark:text-[#F4F2ED]">
                        {roleLabel}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>
                      {isOwner || donor.privacyLevel === 'public'
                        ? donor.districtArea
                        : 'Area restricted'}
                    </span>
                  </span>
                  {donor.joinedDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Joined {donor.joinedDate}</span>
                    </>
                  )}
                </div>

                <p className="text-xs font-semibold text-[#92621A] dark:text-[#FBBF24]">
                  {donor.achievements.length > 0
                    ? donor.achievements[donor.achievements.length - 1].name
                    : 'Sondhani Community Member'}
                </p>
              </div>
            </div>

            {/* Primary Actions (Owner vs Visitor) */}
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-center lg:justify-end shrink-0">
              {isOwner ? (
                <>
                  {onUpdateProfile && (
                    <button
                      type="button"
                      onClick={() => setShowEditModal(true)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-xs border border-[#E2DDD5] dark:border-[#232B33] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit &amp; Privacy</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenRecordDonation}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Droplet className="w-3.5 h-3.5 fill-white" />
                    <span>Record Donation</span>
                  </button>
                </>
              ) : (
                <>
                  {onToggleFollow && (
                    <button
                      type="button"
                      onClick={onToggleFollow}
                      className={`min-h-[40px] px-4 py-2 rounded-xl font-semibold text-xs border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isFollowing
                          ? 'bg-[#EFECE5] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/40'
                          : 'bg-[#FFFFFF] dark:bg-[#192029] text-[#761D32] dark:text-[#F4A5B5] border-[#761D32]/35 dark:border-[#F4A5B5]/35 hover:bg-[#761D32]/8'
                      }`}
                    >
                      {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                      <span>{isFollowing ? 'Following' : 'Follow'}</span>
                    </button>
                  )}
                  {canVisitorContact && (
                    <button
                      type="button"
                      onClick={onContactDonor}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Request Blood</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Single-Row KPI Strip (hairline dividers, no nested card soup) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 mt-6 pt-5 border-t border-[#E2DDD5] dark:border-[#232B33] sm:divide-x sm:divide-[#E2DDD5] dark:sm:divide-[#232B33]">
            <div className="px-3 text-center">
              <div className="font-display text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {donor.donationCount}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Verified Donations
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-display text-2xl font-bold text-[#761D32] dark:text-[#F4A5B5] tabular-nums">
                {donor.donationCount * 3}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Lives Impacted (est.)
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-display text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {certificates.length}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Certificates
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-display text-2xl font-bold text-[#92621A] dark:text-[#FBBF24] tabular-nums">
                {donor.achievements.length}/{SYSTEM_ACHIEVEMENTS.length}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Milestones
              </div>
            </div>

            <div className="px-3 text-center">
              <div className="font-display text-2xl font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                {formatCompactCount(followerCount)}
              </div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Followers
              </div>
            </div>

            <div className="px-3 text-center flex flex-col justify-center">
              <div className={`text-sm font-bold ${statusToneClass}`}>{statusLabel}</div>
              <div className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3] mt-1">
                Donor Status
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Donor profile sections"
        className="flex items-center gap-1.5 border-b border-[#E2DDD5] dark:border-[#232B33] pb-2.5 overflow-x-auto no-scrollbar"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeSection === tab.id}
            onClick={() => setActiveSection(tab.id)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === tab.id
                ? 'bg-[#761D32] text-white'
                : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW (2-Column Editorial Layout) */}
      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Bio / Statement */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                  About {donor.fullName.split(' ')[0]}
                </h2>
                {isOwner && onUpdateProfile && (
                  <button
                    type="button"
                    onClick={() => setShowEditModal(true)}
                    className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
                  >
                    {donor.bio ? 'Edit Bio' : 'Add Bio'}
                  </button>
                )}
              </div>
              {donor.bio ? (
                <p className="text-sm text-[#202A29] dark:text-[#F4F2ED] leading-relaxed">
                  {donor.bio}
                </p>
              ) : (
                <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] italic">
                  {isOwner
                    ? 'Add a short statement about your blood donation journey so classmates and patients can get to know you.'
                    : 'This donor hasn’t added a bio yet.'}
                </p>
              )}
            </div>

            {/* Featured Video Story Highlight (if any) */}
            {featuredVideos.length > 0 && (
              <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                    Featured on Sondhani Originals
                  </h2>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('donor_stories')}
                      className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>All Stories</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {featuredVideos.slice(0, 1).map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onPlayVideoStory?.(story)}
                    className="group w-full text-left flex flex-col sm:flex-row gap-4 items-stretch cursor-pointer"
                  >
                    <div className="relative sm:w-52 aspect-video rounded-xl overflow-hidden bg-[#1C0A10] shrink-0">
                      {(story.imageUrl || story.videoId) && (
                        <img
                          src={
                            story.imageUrl ||
                            `https://i.ytimg.com/vi/${story.videoId}/hqdefault.jpg`
                          }
                          alt={story.videoTitle || 'Donor Story'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                      <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-black/60 text-white border border-white/25 flex items-center justify-center group-hover:bg-[#761D32] transition-colors">
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </span>
                      </span>
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-0.5 space-y-2">
                      <div>
                        <h3 className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED] group-hover:text-[#761D32] dark:group-hover:text-[#F4A5B5] transition-colors">
                          {story.videoTitle || 'Donor Story'}
                        </h3>
                        <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-1 line-clamp-2">
                          {story.content}
                        </p>
                      </div>
                      <p className="text-[11.5px] font-medium text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                        {formatCompactCount(story.viewsCount)} views · {formatCompactCount(story.likesCount)} likes
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Recent Donation Snapshot */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                  Recent Donations
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('donations')}
                  className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Timeline ({donationHistory.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {donationHistory.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center space-y-2">
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    No donation records logged yet.
                  </p>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={onOpenRecordDonation}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
                    >
                      <Droplet className="w-3.5 h-3.5" />
                      <span>Record your first donation</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] divide-y divide-[#E2DDD5] dark:divide-[#232B33]">
                  {donationHistory.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#761D32]/10 dark:bg-[#9E2843]/20 text-[#761D32] dark:text-[#F4A5B5] flex items-center justify-center font-mono font-bold text-xs shrink-0 tabular-nums">
                          #{String(item.donationNumber).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] truncate">
                            {item.location}
                          </p>
                          <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] capitalize">
                            {item.status} · {item.verifiedBy || 'Sondhani Desk'}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-[#525E5C] dark:text-[#9BA6A3] tabular-nums shrink-0 pl-12 sm:pl-0">
                        {item.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Community Posts */}
            {regularPosts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                    Recent Community Posts
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('activity')}
                    className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>All Posts ({regularPosts.length})</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {regularPosts.slice(0, 2).map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => onOpenPost?.(post.id)}
                      className="text-left p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
                          {post.timestamp}
                        </p>
                        <p className="text-xs text-[#202A29] dark:text-[#F4F2ED] leading-relaxed line-clamp-3">
                          {post.content}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums pt-2 border-t border-[#E2DDD5] dark:border-[#232B33]">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {post.likesCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {post.comments.length}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Official Verifiable Certificates Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                  Official Verifiable Certificates
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('certificates')}
                  className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1 cursor-pointer"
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
                      className="text-left p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors group cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="p-2.5 rounded-xl bg-[#761D32]/10 dark:bg-[#9E2843]/20 text-[#761D32] dark:text-[#F4A5B5]">
                          <Award className="w-5 h-5" />
                        </div>
                        <span className="text-[10.5px] font-mono text-[#525E5C] dark:text-[#9BA6A3]">
                          {cert.id}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED] group-hover:text-[#761D32] dark:group-hover:text-[#F4A5B5] transition-colors">
                        {cert.achievementName}
                      </h3>
                      <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5 tabular-nums">
                        {cert.verifiedDonationCount} verified donations · Issued {cert.issueDate}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Rail */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Eligibility & Cooldown Ring */}
            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                    <Clock className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
                    <span>Eligibility</span>
                  </div>
                  <p className="font-display text-lg font-bold text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
                    {donor.estimatedNextEligibility || 'Ready'}
                  </p>
                </div>
                <EligibilityCooldownRing donor={donor} compact />
              </div>
              <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
                Informational estimate based on the standard 90-day interval. Final medical clearance is confirmed during hospital screening.
              </p>
            </div>

            {/* Next Milestone Progress */}
            <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                  Next Milestone
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSection('achievements')}
                  className="text-[11px] font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <p className="text-xs font-bold text-[#202A29] dark:text-[#F4F2ED]">
                {nextMilestone ? nextMilestone.name : 'Sondhani Legend — Max Tier'}
              </p>
              <div className="h-2 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#761D32] dark:bg-[#F4A5B5] transition-[width] duration-500 ease-out"
                  style={{ width: `${milestoneProgressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                {nextMilestone
                  ? `${donor.donationCount} / ${nextMilestone.threshold} verified donations`
                  : `${donor.donationCount} verified donations completed`}
              </p>
            </div>

            {/* Owner Profile Strength Checklist */}
            {isOwner && onUpdateProfile && (
              <ProfileCompletenessCard
                donor={donor}
                onEditProfile={() => setShowEditModal(true)}
                onRecordDonation={onOpenRecordDonation}
              />
            )}

            {/* Blood Group Compatibility Matrix */}
            <ProfileCompatibilityCard bloodGroup={donor.bloodGroup} />

            {/* Contact & Privacy Card */}
            <ProfileContactPrivacyCard
              donor={donor}
              isOwner={isOwner}
              onContactDonor={onContactDonor}
              onEditProfile={onUpdateProfile ? () => setShowEditModal(true) : undefined}
              onCopyDonorId={handleCopyDonorId}
              copiedId={copiedId}
            />
          </aside>
        </div>
      )}

      {/* TAB 2: ACTIVITY & POSTS */}
      {activeSection === 'activity' && (
        <ProfileActivityTab
          donor={donor}
          posts={posts}
          featuredVideos={featuredVideos}
          onOpenPost={onOpenPost}
          onPlayVideoStory={onPlayVideoStory}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* TAB 3: DONATIONS TIMELINE (with search + status filters) */}
      {activeSection === 'donations' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                Verified Donation Timeline
              </h2>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                Only authorized Sondhani verifications count toward official milestones.
              </p>
            </div>
            {isOwner && (
              <button
                type="button"
                onClick={onOpenRecordDonation}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold inline-flex items-center gap-1.5 w-fit cursor-pointer"
              >
                <Droplet className="w-3.5 h-3.5 fill-white" />
                <span>Log Donation</span>
              </button>
            )}
          </div>

          {donationHistory.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={donationSearch}
                  onChange={(e) => setDonationSearch(e.target.value)}
                  placeholder="Search location, date, verifier..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-xs text-[#202A29] dark:text-[#F4F2ED] focus:outline-none focus:border-[#761D32]"
                />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#192029] w-fit">
                {(['all', 'verified', 'pending', 'rejected'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setDonationStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      donationStatusFilter === status
                        ? 'bg-[#FFFFFF] dark:bg-[#12171E] text-[#202A29] dark:text-[#F4F2ED] shadow-xs'
                        : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredDonations.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              {donationHistory.length === 0
                ? 'No donation history recorded for this donor profile yet.'
                : 'No donation records match your search or status filter.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDonations.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#761D32]/10 dark:bg-[#9E2843]/20 text-[#761D32] dark:text-[#F4A5B5] flex items-center justify-center font-mono font-bold text-xs shrink-0 tabular-nums">
                      #{String(item.donationNumber).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">
                          Donation #{item.donationNumber}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold capitalize ${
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

      {/* TAB 4: ACHIEVEMENTS */}
      {activeSection === 'achievements' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                Official Sondhani Milestone Roadmap
              </h2>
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
                      : 'bg-[#F7F5F1] dark:bg-[#0B0E11] border-[#E2DDD5] dark:border-[#232B33] opacity-85'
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
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <h3 className="font-display font-bold text-sm text-[#202A29] dark:text-[#F4F2ED]">
                        {tier.name}
                      </h3>
                      <span
                        className={`text-[10.5px] font-medium capitalize ${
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
                      <span>Target: {tier.threshold}</span>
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

      {/* TAB 5: CERTIFICATES */}
      {activeSection === 'certificates' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Issued Certificates of Honour
            </h2>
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
                  className="text-left p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Award className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5] shrink-0" />
                      <span className="font-display font-bold text-base text-[#202A29] dark:text-[#F4F2ED] group-hover:text-[#761D32] dark:group-hover:text-[#F4A5B5] truncate">
                        {cert.achievementName}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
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

      {/* TAB 6: ABOUT & SETTINGS */}
      {activeSection === 'about' && (
        <ProfileAboutSettingsTab
          donor={donor}
          isOwner={isOwner}
          onEditProfile={onUpdateProfile ? () => setShowEditModal(true) : undefined}
          onOpenDashboard={onOpenDashboard}
          onCopyDonorId={handleCopyDonorId}
          copiedId={copiedId}
        />
      )}

      {/* Share Profile Modal */}
      {showShareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share donor profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowShareModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
        >
          <div className="relative w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 shadow-xl space-y-4 text-center animate-scale-up">
            <h3 className="font-display font-bold text-lg text-[#202A29] dark:text-[#F4F2ED]">
              Share Digital Donor Passport
            </h3>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Share this permanent Sondhani donor passport link with classmates and patients.
            </p>

            <div className="p-4 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-left space-y-2">
              <div className="flex items-center gap-3">
                <DonorAvatar src={donor.avatarUrl} name={donor.fullName} className="w-12 h-12 rounded-xl shrink-0" />
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED] truncate">
                    {donor.fullName}
                  </h4>
                  <p className="text-xs text-[#761D32] dark:text-[#F4A5B5] font-mono font-semibold">
                    {donor.bloodGroup} · {formatCompactBatch(donor.batch)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] pt-2 border-t border-[#E2DDD5] dark:border-[#232B33]">
                {donor.donationCount} verified blood donations with Sondhani SZMC Bogura.
              </p>
            </div>

            <input
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full px-3 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[11px] font-mono text-[#525E5C] dark:text-[#9BA6A3]"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[40px] flex-1 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                {copied ? 'Link Copied!' : 'Copy Link'}
              </button>
              <a
                href={buildFacebookSharerUrl(shareUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#1465CC] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowShareModal(false)}
              className="w-full min-h-[38px] py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-xs border border-[#E2DDD5] dark:border-[#232B33] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Profile & Privacy Modal */}
      {showEditModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit donor profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 overflow-y-auto animate-fade-in"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-7 shadow-xl space-y-4 my-auto animate-scale-up">
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] cursor-pointer"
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
                    src={avatarUrl}
                    name={fullName || donor.fullName}
                    className="w-12 h-12 rounded-xl shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">Profile Photo</div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[11px] font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                        {uploadingAvatar ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3 text-[#761D32] dark:text-[#F4A5B5]" />
                        )}
                        <span>{uploadingAvatar ? 'Uploading...' : 'Upload'}</span>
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
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarUrl('')}
                          title="Reset to Sondhani logo"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#B92F45] hover:bg-[#B92F45]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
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
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[11px] font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                        {uploadingCover ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Upload className="w-3 h-3 text-[#761D32] dark:text-[#F4A5B5]" />
                        )}
                        <span>{uploadingCover ? 'Uploading...' : 'Upload'}</span>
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
                      {coverUrl && (
                        <button
                          type="button"
                          onClick={() => setCoverUrl('')}
                          title="Remove cover image"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#B92F45] hover:bg-[#B92F45]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#202A29] dark:text-[#F4F2ED] mb-1">Bio / Statement</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share why you donate blood or a note for fellow SZMC members..."
                  className={fieldInputClass}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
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
