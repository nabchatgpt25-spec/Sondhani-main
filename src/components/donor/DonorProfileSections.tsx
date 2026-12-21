import React from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Droplet,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Play,
  ShieldCheck,
  UserCheck,
  Calendar,
  Hash,
  Sparkles,
} from 'lucide-react';
import type { BloodGroup, CommunityPost, Donor } from '../../types';
import {
  BLOOD_GROUPS,
  formatCompactBatch,
  getCompatibleDonorsFor,
  isBloodCompatible,
  maskPhoneNumber,
} from '../../utils/bloodUtils';
import { getRoleLabel } from '../../utils/rolePermissions';
import { formatCompactCount } from '../../utils/youtubeUtils';

interface ProfileCompatibilityCardProps {
  bloodGroup: BloodGroup;
}

export const ProfileCompatibilityCard: React.FC<ProfileCompatibilityCardProps> = ({
  bloodGroup,
}) => {
  const canDonateTo = BLOOD_GROUPS.filter((recipient) =>
    isBloodCompatible(bloodGroup, recipient)
  );
  const canReceiveFrom = getCompatibleDonorsFor(bloodGroup);

  return (
    <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Droplet className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] fill-[#761D32]/15" />
          <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
            Blood Compatibility
          </h3>
        </div>
        <span className="font-mono text-xs font-bold text-[#761D32] dark:text-[#F4A5B5]">
          {bloodGroup}
        </span>
      </div>

      <div className="space-y-3 text-xs">
        <div className="space-y-1.5">
          <p className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">
            Can donate to ({canDonateTo.length})
          </p>
          <p className="font-mono text-[12px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
            {canDonateTo.join(' · ')}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[#E2DDD5] dark:border-[#232B33] space-y-1.5">
          <p className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">
            Can receive from ({canReceiveFrom.length})
          </p>
          <p className="font-mono text-[12px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
            {canReceiveFrom.join(' · ')}
          </p>
        </div>
      </div>

      <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
        General ABO/Rh reference only. Final cross-matching is always performed by the hospital transfusion lab.
      </p>
    </div>
  );
};

interface ProfileCompletenessCardProps {
  donor: Donor;
  onEditProfile: () => void;
  onRecordDonation: () => void;
}

export const ProfileCompletenessCard: React.FC<ProfileCompletenessCardProps> = ({
  donor,
  onEditProfile,
  onRecordDonation,
}) => {
  const items = [
    {
      id: 'photo',
      label: 'Profile photo uploaded',
      done: Boolean(donor.avatarUrl && donor.avatarUrl.trim()),
      actionLabel: 'Add',
      onAction: onEditProfile,
    },
    {
      id: 'bio',
      label: 'Donor bio or statement',
      done: Boolean(donor.bio && donor.bio.trim().length >= 8),
      actionLabel: 'Write',
      onAction: onEditProfile,
    },
    {
      id: 'phone',
      label: 'Contact phone number',
      done: Boolean(donor.phoneNumber && donor.phoneNumber.trim().length >= 7),
      actionLabel: 'Add',
      onAction: onEditProfile,
    },
    {
      id: 'area',
      label: 'Campus / district location',
      done: Boolean(donor.districtArea && donor.districtArea.trim()),
      actionLabel: 'Set',
      onAction: onEditProfile,
    },
    {
      id: 'donation',
      label: 'First donation recorded',
      done: donor.donationCount > 0,
      actionLabel: 'Record',
      onAction: onRecordDonation,
    },
    {
      id: 'verified',
      label: 'Verified by Sondhani Desk',
      done: donor.isVerifiedDonor,
      actionLabel: 'Pending',
      onAction: undefined,
    },
  ];

  const completedCount = items.filter((i) => i.done).length;
  const pct = Math.round((completedCount / items.length) * 100);

  return (
    <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
          <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
            Profile Strength
          </h3>
        </div>
        <span className="font-mono text-xs font-bold text-[#761D32] dark:text-[#F4A5B5] tabular-nums">
          {pct}%
        </span>
      </div>

      <div className="h-2 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#761D32] dark:bg-[#F4A5B5] transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="divide-y divide-[#E2DDD5]/70 dark:divide-[#232B33] text-xs">
        {items.map((item) => (
          <li key={item.id} className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {item.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#3B6B58] dark:text-[#8CA69A] shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-[#9BA6A3] shrink-0" />
              )}
              <span
                className={`truncate ${
                  item.done
                    ? 'text-[#525E5C] dark:text-[#9BA6A3] line-through decoration-[#9BA6A3]/50'
                    : 'text-[#202A29] dark:text-[#F4F2ED] font-medium'
                }`}
              >
                {item.label}
              </span>
            </div>
            {!item.done && item.onAction ? (
              <button
                type="button"
                onClick={item.onAction}
                className="text-[11px] font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline shrink-0 cursor-pointer"
              >
                {item.actionLabel}
              </button>
            ) : !item.done ? (
              <span className="text-[11px] text-[#92621A] dark:text-[#FBBF24] shrink-0">
                {item.actionLabel}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
};

interface ProfileContactPrivacyCardProps {
  donor: Donor;
  isOwner: boolean;
  onContactDonor?: () => void;
  onEditProfile?: () => void;
  onCopyDonorId: () => void;
  copiedId: boolean;
}

export const ProfileContactPrivacyCard: React.FC<ProfileContactPrivacyCardProps> = ({
  donor,
  isOwner,
  onContactDonor,
  onEditProfile,
  onCopyDonorId,
  copiedId,
}) => {
  const canRevealFullContact =
    isOwner || (donor.privacyLevel === 'public' && donor.contactPreference === 'allow_request');
  const displayPhone = donor.phoneNumber
    ? isOwner
      ? donor.phoneNumber
      : maskPhoneNumber(donor.phoneNumber)
    : 'Not provided';
  const displayArea =
    isOwner || donor.privacyLevel === 'public'
      ? donor.districtArea
      : donor.privacyLevel === 'limited'
      ? 'Area restricted (SZMC)'
      : 'Private profile';

  const privacyLabel =
    donor.privacyLevel === 'public'
      ? 'Public Directory'
      : donor.privacyLevel === 'limited'
      ? 'Limited Visibility'
      : 'Private (Hidden)';

  return (
    <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
          <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
            Contact &amp; Privacy
          </h3>
        </div>
        {isOwner && onEditProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="text-[11px] font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            Edit
          </button>
        )}
      </div>

      <dl className="space-y-3 text-xs">
        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
            <Hash className="w-3.5 h-3.5" />
            <span>Donor ID</span>
          </dt>
          <dd className="flex items-center gap-1.5 min-w-0">
            <span className="font-mono text-[11px] text-[#202A29] dark:text-[#F4F2ED] truncate max-w-[130px]">
              {donor.id}
            </span>
            <button
              type="button"
              onClick={onCopyDonorId}
              aria-label="Copy Donor ID"
              className="text-[#525E5C] hover:text-[#761D32] dark:text-[#9BA6A3] dark:hover:text-[#F4A5B5] shrink-0 cursor-pointer"
            >
              {copiedId ? <Check className="w-3.5 h-3.5 text-[#3B6B58]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
            <MapPin className="w-3.5 h-3.5" />
            <span>Area</span>
          </dt>
          <dd className="text-right font-medium text-[#202A29] dark:text-[#F4F2ED] truncate">
            {displayArea}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
            <Phone className="w-3.5 h-3.5" />
            <span>Phone</span>
          </dt>
          <dd className="text-right font-mono text-[11.5px] text-[#202A29] dark:text-[#F4F2ED]">
            {displayPhone}
          </dd>
        </div>

        {isOwner && donor.email && (
          <div className="flex items-start justify-between gap-3">
            <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </dt>
            <dd className="text-right text-[#202A29] dark:text-[#F4F2ED] truncate max-w-[175px]">
              {donor.email}
            </dd>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
            {donor.privacyLevel === 'private' ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>Visibility</span>
          </dt>
          <dd className="text-right font-medium text-[#202A29] dark:text-[#F4F2ED]">
            {privacyLabel}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-[#525E5C] dark:text-[#9BA6A3] shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span>Joined</span>
          </dt>
          <dd className="text-right font-mono text-[11.5px] text-[#202A29] dark:text-[#F4F2ED] tabular-nums">
            {donor.joinedDate || '—'}
          </dd>
        </div>
      </dl>

      {!isOwner && onContactDonor && (
        <div className="pt-2 border-t border-[#E2DDD5] dark:border-[#232B33]">
          {donor.contactPreference === 'allow_request' && canRevealFullContact ? (
            <button
              type="button"
              onClick={onContactDonor}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Send Blood Request</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Direct contact is disabled by this donor’s privacy preference.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ProfileActivityTabProps {
  donor: Donor;
  posts: CommunityPost[];
  featuredVideos: CommunityPost[];
  onOpenPost?: (postId: string) => void;
  onPlayVideoStory?: (story: CommunityPost) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ProfileActivityTab: React.FC<ProfileActivityTabProps> = ({
  donor,
  posts,
  featuredVideos,
  onOpenPost,
  onPlayVideoStory,
  onNavigateTab,
}) => {
  const regularPosts = posts.filter((p) => p.postType !== 'video_story');

  return (
    <div className="space-y-6 animate-fade-in">
      {featuredVideos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Featured Sondhani Video Stories ({featuredVideos.length})
            </h3>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('donor_stories')}
                className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
              >
                All Donor Stories
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredVideos.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => onPlayVideoStory?.(story)}
                className="group text-left rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50 dark:hover:border-[#F4A5B5]/50 transition-colors cursor-pointer"
              >
                <div className="relative aspect-video w-full bg-[#1C0A10] overflow-hidden">
                  {(story.imageUrl || story.videoId) && (
                    <img
                      src={
                        story.imageUrl ||
                        `https://i.ytimg.com/vi/${story.videoId}/hqdefault.jpg`
                      }
                      alt={story.videoTitle || 'Donor Story'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span className="w-11 h-11 rounded-full bg-black/60 text-white border border-white/25 flex items-center justify-center group-hover:bg-[#761D32] transition-colors">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h4 className="font-display font-bold text-sm text-[#202A29] dark:text-[#F4F2ED] line-clamp-1">
                    {story.videoTitle || 'Donor Story'}
                  </h4>
                  <p className="text-[11.5px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                    {formatCompactCount(story.viewsCount)} views · {formatCompactCount(story.likesCount)} likes
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
            Community Posts ({regularPosts.length})
          </h3>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('community')}
              className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
            >
              Open Community Feed
            </button>
          )}
        </div>

        {regularPosts.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center space-y-2">
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              {donor.fullName} hasn’t published any community posts yet.
            </p>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('community')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline cursor-pointer"
              >
                <span>Explore Community Feed</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {regularPosts.map((post) => (
              <div
                key={post.id}
                className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
                  <span className="capitalize font-medium text-[#761D32] dark:text-[#F4A5B5]">
                    {post.postType.replace(/_/g, ' ')}
                  </span>
                  <span>{post.timestamp}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#202A29] dark:text-[#F4F2ED] leading-relaxed whitespace-pre-line line-clamp-4">
                  {post.content}
                </p>
                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt="Post attachment"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 rounded-xl object-cover border border-[#E2DDD5] dark:border-[#232B33]"
                  />
                )}
                <div className="flex items-center justify-between pt-2.5 border-t border-[#E2DDD5] dark:border-[#232B33] text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      {post.likesCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.comments.length}
                    </span>
                  </div>
                  {onOpenPost && (
                    <button
                      type="button"
                      onClick={() => onOpenPost(post.id)}
                      className="text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Discussion</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ProfileAboutSettingsTabProps {
  donor: Donor;
  isOwner: boolean;
  onEditProfile?: () => void;
  onOpenDashboard?: () => void;
  onCopyDonorId: () => void;
  copiedId: boolean;
}

export const ProfileAboutSettingsTab: React.FC<ProfileAboutSettingsTabProps> = ({
  donor,
  isOwner,
  onEditProfile,
  onOpenDashboard,
  onCopyDonorId,
  copiedId,
}) => {
  const details = [
    { label: 'Full Name', value: donor.fullName },
    { label: 'Blood Group', value: donor.bloodGroup, mono: true },
    { label: 'SZMC Batch', value: formatCompactBatch(donor.batch) },
    {
      label: 'Campus Role',
      value: getRoleLabel(donor.role),
    },
    {
      label: 'Verification Status',
      value: donor.isVerifiedDonor ? 'Verified by Sondhani Admin Desk' : 'Standard Member (Pending Verification)',
    },
    {
      label: 'Account Status',
      value: donor.accountStatus.charAt(0).toUpperCase() + donor.accountStatus.slice(1),
    },
    {
      label: 'District / Area',
      value:
        isOwner || donor.privacyLevel === 'public'
          ? donor.districtArea
          : donor.privacyLevel === 'limited'
          ? 'Masked for privacy'
          : 'Hidden',
    },
    {
      label: 'Last Donation Date',
      value: donor.lastDonationDate || 'No donations recorded yet',
      mono: Boolean(donor.lastDonationDate),
    },
    {
      label: 'Next Estimated Eligibility',
      value: donor.estimatedNextEligibility || 'Ready',
    },
    {
      label: 'Member Since',
      value: donor.joinedDate || '—',
      mono: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      <div className="lg:col-span-8 space-y-5">
        <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Digital Donor Passport Details
            </h3>
            {isOwner && onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile &amp; Privacy</span>
              </button>
            )}
          </div>

          <dl className="divide-y divide-[#E2DDD5] dark:divide-[#232B33] text-xs">
            {details.map((row) => (
              <div key={row.label} className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
                <dt className="text-[#525E5C] dark:text-[#9BA6A3]">{row.label}</dt>
                <dd
                  className={`font-semibold text-[#202A29] dark:text-[#F4F2ED] ${
                    row.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {isOwner && (
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
              <h3 className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
                Privacy &amp; Account Controls
              </h3>
            </div>
            <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
              Your phone number is always masked to other visitors. You control whether your profile appears in the public Find Blood directory and whether patients can send blood request messages through Sondhani.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {onEditProfile && (
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="min-h-[38px] px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold cursor-pointer"
                >
                  Manage Visibility &amp; Photo
                </button>
              )}
              {onOpenDashboard && (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="min-h-[38px] px-4 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold cursor-pointer"
                >
                  Open Donor Portal
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 space-y-5">
        <ProfileCompatibilityCard bloodGroup={donor.bloodGroup} />
        <ProfileContactPrivacyCard
          donor={donor}
          isOwner={isOwner}
          onEditProfile={onEditProfile}
          onCopyDonorId={onCopyDonorId}
          copiedId={copiedId}
        />
      </div>
    </div>
  );
};
