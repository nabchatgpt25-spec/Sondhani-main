import React, { useEffect, useMemo, useState } from 'react';
import { isExecutiveRole } from '../../utils/rolePermissions';
import {
  ArrowRight,
  Award,
  Bookmark,
  Clapperboard,
  Compass,
  Droplet,
  HandHeart,
  Heart,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type {
  Certificate,
  CommunityPost,
  CommunityPostType,
  CommunitySocialState,
  Donor,
  PostVisibility,
  ReactionType,
  ReportReason,
} from '../../types';
import { CommunityComposerModal } from './CommunityComposerModal';
import { CommunityDiscoverySidebar } from './CommunityDiscoverySidebar';
import { CommunityPostCard } from './CommunityPostCard';
import { BlockedMembersModal, ReportPostModal } from './CommunitySafetyModals';
import { SondhaniOriginalsSection, VideoStoryModal } from './SondhaniOriginalsSection';
import {
  classifyMemberCohort,
  getMutualConnections,
  type MemberCohort,
  scorePostForFeed,
} from './communityUtils';

type FeedTab = 'for_you' | 'following' | 'stories' | 'video_stories' | 'discussions' | 'volunteer' | 'official' | 'saved';

interface CommunityViewProps {
  posts: CommunityPost[];
  donors: Donor[];
  certificates: Certificate[];
  currentDonor: Donor | null;
  social: CommunitySocialState;
  focusedPostId?: string | null;
  onClearFocusedPost?: () => void;
  authToken?: string | null;
  onSelectDonor: (donor: Donor) => void;
  onGoToBloodRequests: () => void;
  onReactPost: (postId: string, reactionType: ReactionType) => void;
  onBookmarkPost: (postId: string) => void;
  onPinPost: (postId: string) => void;
  onAddComment: (postId: string, text: string, parentId?: string) => Promise<void> | void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onCreatePost: (payload: {
    postType: CommunityPostType;
    content: string;
    imageUrl?: string;
    visibility: PostVisibility;
    isPinned?: boolean;
  }) => Promise<boolean> | void;
  onDeletePost: (postId: string) => void;
  onFollowToggle: (donorId: string) => void;
  onBlockToggle: (donorId: string, donorName: string) => void;
  onReportPost: (payload: {
    postId: string;
    commentId?: string;
    reason: ReportReason;
    details?: string;
  }) => Promise<boolean> | void;
  onResolveReport: (reportId: string, action: 'dismiss' | 'resolve' | 'remove_post') => void;
  onSharePost: (post: CommunityPost) => void;
  onOpenAdminStories?: () => void;
  onOpenFullGallery?: () => void;
  onRecordVideoView?: (storyId: string) => void;
  onShareVideoStory?: (story: CommunityPost) => void;
  onRequireAuth: () => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  posts,
  donors,
  certificates,
  currentDonor,
  social,
  focusedPostId,
  onClearFocusedPost,
  authToken,
  onSelectDonor,
  onGoToBloodRequests,
  onReactPost,
  onBookmarkPost,
  onPinPost,
  onAddComment,
  onDeleteComment,
  onCreatePost,
  onDeletePost,
  onFollowToggle,
  onBlockToggle,
  onReportPost,
  onResolveReport,
  onSharePost,
  onOpenAdminStories,
  onOpenFullGallery,
  onRecordVideoView,
  onShareVideoStory,
  onRequireAuth,
}) => {
  const [feedTab, setFeedTab] = useState<FeedTab>('for_you');
  const [cohortFilter, setCohortFilter] = useState<'all' | MemberCohort>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobilePanel, setMobilePanel] = useState<'feed' | 'discover'>('feed');
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerType, setComposerType] = useState<CommunityPostType>('story');
  const [reportTarget, setReportTarget] = useState<{ post: CommunityPost; commentId?: string } | null>(null);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [activeVideoStory, setActiveVideoStory] = useState<CommunityPost | null>(null);
  const [highlightedPostId, setHighlightedPostId] = useState<string | null>(focusedPostId ?? null);

  const isStaff = isExecutiveRole(currentDonor?.role);
  const followingSet = useMemo(() => new Set(social.followingIds), [social.followingIds]);
  const blockedSet = useMemo(() => new Set(social.blockedDonorIds), [social.blockedDonorIds]);
  const donorById = useMemo(() => new Map(donors.map((d) => [d.id, d])), [donors]);

  // Handle deep-link or notification post focus
  useEffect(() => {
    if (!focusedPostId) return;
    setFeedTab('for_you');
    setCohortFilter('all');
    setSearchQuery('');
    setMobilePanel('feed');
    setHighlightedPostId(focusedPostId);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`community-post-${focusedPostId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    const clearTimer = window.setTimeout(() => {
      setHighlightedPostId(null);
      onClearFocusedPost?.();
    }, 4500);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }, [focusedPostId, onClearFocusedPost]);

  const handleJumpToPost = (postId: string) => {
    setFeedTab('for_you');
    setCohortFilter('all');
    setSearchQuery('');
    setMobilePanel('feed');
    setHighlightedPostId(postId);
    window.setTimeout(() => {
      const el = document.getElementById(`community-post-${postId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    window.setTimeout(() => setHighlightedPostId((curr) => (curr === postId ? null : curr)), 3500);
  };

  const openComposerWith = (type: CommunityPostType) => {
    if (!currentDonor) {
      onRequireAuth();
      return;
    }
    setComposerType(type);
    setComposerOpen(true);
  };

  const publishedVideoStories = useMemo(
    () =>
      posts.filter(
        (p) => p.postType === 'video_story' && p.isPublished !== false && Boolean(p.videoId)
      ),
    [posts]
  );

  // Filter + personalize posts
  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      if (blockedSet.has(post.authorId)) return false;

      // Never show unpublished video story drafts in the public Community feed
      if (post.postType === 'video_story' && post.isPublished === false) return false;

      // In standard feed tabs, honor admin's "Show in Community Feed" toggle
      if (
        feedTab !== 'video_stories' &&
        post.postType === 'video_story' &&
        post.showInFeed === false
      ) {
        return false;
      }

      if (feedTab === 'following') {
        if (!currentDonor) return false;
        if (post.authorId !== currentDonor.id && !followingSet.has(post.authorId)) return false;
      } else if (feedTab === 'stories') {
        if (!['story', 'achievement', 'certificate'].includes(post.postType)) return false;
      } else if (feedTab === 'video_stories') {
        if (post.postType !== 'video_story') return false;
      } else if (feedTab === 'discussions') {
        if (post.postType !== 'discussion') return false;
      } else if (feedTab === 'volunteer') {
        if (post.postType !== 'volunteer') return false;
      } else if (feedTab === 'official') {
        if (post.postType !== 'announcement') return false;
      } else if (feedTab === 'saved') {
        if (!post.isBookmarked) return false;
      }

      if (cohortFilter !== 'all') {
        const cohort = classifyMemberCohort(post.authorBatch, post.authorRole);
        if (cohort !== cohortFilter) return false;
      }

      if (q) {
        const haystack = `${post.authorName} ${post.authorBatch} ${post.authorBloodGroup} ${post.content} ${post.achievementTitle ?? ''} ${post.videoTitle ?? ''} ${post.videoDonorName ?? ''} ${post.videoDonorBatch ?? ''} ${post.videoCategory ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (feedTab === 'for_you') {
      return filtered
        .map((post, idx) => ({
          post,
          score: scorePostForFeed(post, currentDonor, followingSet, donorById, idx),
        }))
        .sort((a, b) => b.score - a.score)
        .map((item) => item.post);
    }

    return filtered;
  }, [posts, blockedSet, feedTab, currentDonor, followingSet, cohortFilter, searchQuery, donorById]);

  // Verified members spotlight strip (strictly real verified donors)
  const verifiedSpotlight = useMemo(() => {
    return donors
      .filter(
        (d) =>
          d.isVerifiedDonor &&
          d.accountStatus !== 'suspended' &&
          d.privacyLevel !== 'private' &&
          !blockedSet.has(d.id)
      )
      .sort((a, b) => b.donationCount - a.donationCount)
      .slice(0, 8);
  }, [donors, blockedSet]);

  const savedCount = useMemo(() => posts.filter((p) => p.isBookmarked).length, [posts]);
  const publishedPostCount = useMemo(
    () => posts.filter((p) => !(p.postType === 'video_story' && p.isPublished === false)).length,
    [posts]
  );

  const feedTabs: Array<{ id: FeedTab; label: string; icon: React.ReactNode; count?: number }> = [
    { id: 'for_you', label: 'For You', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'following', label: 'Following', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'stories', label: 'Stories & Milestones', icon: <Award className="w-3.5 h-3.5" /> },
    {
      id: 'video_stories',
      label: 'Video Stories',
      icon: <Clapperboard className="w-3.5 h-3.5" />,
      count: publishedVideoStories.length,
    },
    { id: 'discussions', label: 'Discussions', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'volunteer', label: 'Volunteer', icon: <HandHeart className="w-3.5 h-3.5" /> },
    { id: 'official', label: 'Official', icon: <Megaphone className="w-3.5 h-3.5" /> },
    { id: 'saved', label: 'Saved', icon: <Bookmark className="w-3.5 h-3.5" />, count: savedCount },
  ];

  const openReportsCount = (social.reports ?? []).filter((r) => r.status === 'open').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-20 space-y-5">
      {/* Top Section Switcher: Sondhani Donor Stories | Community Feed */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div
          role="tablist"
          aria-label="Community section switcher"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => onOpenFullGallery?.()}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:text-[#B91026] dark:hover:text-[#FF8DA6] hover:bg-[var(--bg-surface)] transition-all cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Clapperboard className="w-4 h-4 text-[#B91026] dark:text-[#FF8DA6]" />
            <span>Sondhani Donor Stories</span>
            {publishedVideoStories.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCECEF] dark:bg-[#B91026]/20 text-[#B91026] dark:text-[#FF95A8] tabular-nums">
                {publishedVideoStories.length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={true}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#B91026] text-white shadow-[0_6px_16px_rgba(185,16,38,0.28)] cursor-default whitespace-nowrap min-h-[42px]"
          >
            <Users className="w-4 h-4" />
            <span>Community Feed</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white tabular-nums">
              {publishedPostCount}
            </span>
          </button>
        </div>
      </div>

      {/* Editorial Community Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[#761D32] dark:text-[#E27B8C]">Sondhani SZMC Network</span>
            <span aria-hidden="true">·</span>
            <span>{donors.length} Members</span>
            <span aria-hidden="true">·</span>
            <span>{publishedPostCount} Posts</span>
            {currentDonor && (
              <>
                <span aria-hidden="true">·</span>
                <span>{social.followingIds.length} Following</span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Sondhani Community
          </h1>
          <p className="text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Stories, verified donation milestones, volunteer moments, and meaningful discussions across SZMC students,
            interns, and alumni.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGoToBloodRequests}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#B92F45]/50 text-xs font-semibold text-[var(--text-primary)] transition-colors min-h-[40px]"
          >
            <Droplet className="w-3.5 h-3.5 text-[#B92F45]" />
            <span>Need Blood? Requests</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          </button>

          <button
            type="button"
            onClick={() => openComposerWith('story')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold shadow-sm transition-colors min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Share Update</span>
          </button>
        </div>
      </header>

      {/* Mobile Feed / Discover Switcher */}
      <div className="flex lg:hidden items-center gap-1 p-1 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => setMobilePanel('feed')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[40px] ${
            mobilePanel === 'feed'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)]'
          }`}
        >
          Community Feed
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('discover')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors min-h-[40px] inline-flex items-center justify-center gap-1.5 ${
            mobilePanel === 'discover'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Discover & Members</span>
          {isStaff && openReportsCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-[#B92F45]" aria-label={`${openReportsCount} open reports`} />
          )}
        </button>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_336px] gap-6 items-start">
        {/* LEFT COLUMN: Personalized Feed */}
        <div className={`space-y-4 min-w-0 ${mobilePanel === 'discover' ? 'hidden lg:block' : 'block'}`}>
          {/* Quick Structured Composer Bar */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              {currentDonor ? (
                <img
                  src={currentDonor.avatarUrl}
                  alt={currentDonor.fullName}
                  className="w-10 h-10 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[var(--bg-inset)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 text-[#761D32]" />
                </div>
              )}
              <button
                type="button"
                onClick={() => openComposerWith('story')}
                className="flex-1 text-left px-4 py-2.5 rounded-xl bg-[var(--bg-inset)] hover:bg-[var(--border-subtle)]/40 text-xs sm:text-sm text-[var(--text-muted)] transition-colors min-h-[42px]"
              >
                {currentDonor
                  ? `Share a donation story, volunteer note, or discussion, ${currentDonor.fullName.split(' ')[0]}...`
                  : 'Sign in to share your donation story or join SZMC discussions...'}
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                type="button"
                onClick={() => openComposerWith('story')}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[#761D32] hover:bg-[var(--bg-inset)] transition-colors"
              >
                <Heart className="w-3.5 h-3.5 text-[#B92F45]" />
                <span>Donation Story</span>
              </button>
              <button
                type="button"
                onClick={() => openComposerWith('achievement')}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[#761D32] hover:bg-[var(--bg-inset)] transition-colors"
              >
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Milestone</span>
              </button>
              <button
                type="button"
                onClick={() => openComposerWith('volunteer')}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[#761D32] hover:bg-[var(--bg-inset)] transition-colors"
              >
                <HandHeart className="w-3.5 h-3.5 text-[#4B7564]" />
                <span>Volunteer</span>
              </button>
              <button
                type="button"
                onClick={() => openComposerWith('discussion')}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[#761D32] hover:bg-[var(--bg-inset)] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#761D32]" />
                <span>Discussion</span>
              </button>
              {isStaff && (
                <button
                  type="button"
                  onClick={() => openComposerWith('announcement')}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#761D32] bg-[#761D32]/8 hover:bg-[#761D32]/15 transition-colors"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Announcement</span>
                </button>
              )}
            </div>
          </div>

          {/* Verified Donors Recognition Strip */}
          {verifiedSpotlight.length > 0 && (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--text-primary)]">Verified Donors & Alumni</span>
                <span className="text-[11px] text-[var(--text-muted)]">Tap a member to view profile</span>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                {verifiedSpotlight.map((member) => {
                  const topBadge = member.achievements[member.achievements.length - 1]?.name;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => onSelectDonor(member)}
                      className="shrink-0 w-[132px] p-2.5 rounded-xl bg-[var(--bg-inset)] hover:bg-[var(--border-subtle)]/40 transition-colors text-left space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={member.avatarUrl}
                          alt={member.fullName}
                          className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                        />
                        <span className="text-xs font-mono font-bold text-[#761D32] dark:text-[#E27B8C]">
                          {member.bloodGroup}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{member.fullName}</p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate">
                        {topBadge ? `${topBadge} · ` : ''}
                        {member.donationCount}x
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sondhani Originals — Donor Video Stories Shelf */}
          <SondhaniOriginalsSection
            stories={publishedVideoStories}
            isAdmin={isStaff}
            onPlayStory={setActiveVideoStory}
            onOpenAdminStories={onOpenAdminStories}
            onOpenFullGallery={onOpenFullGallery}
          />

          {/* Feed Navigation Tabs + Cohort & Search Controls */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              {feedTabs.map((tab) => {
                const active = feedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if ((tab.id === 'following' || tab.id === 'saved') && !currentDonor) {
                        onRequireAuth();
                        return;
                      }
                      setFeedTab(tab.id);
                    }}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] ${
                      active
                        ? 'bg-[#761D32] text-white shadow-xs'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && tab.count > 0 && (
                      <span className={`font-mono text-[10px] ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Cohort Filter + Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] self-start">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'student', label: 'Students' },
                    { id: 'intern', label: 'Interns' },
                    { id: 'alumni', label: 'Alumni' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCohortFilter(c.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      cohortFilter === c.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stories, batch, blood group, or member..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#761D32]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Posts Feed List */}
          {visiblePosts.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {feedTab === 'following'
                  ? 'Your Following feed is quiet right now'
                  : feedTab === 'saved'
                  ? 'No saved posts yet'
                  : feedTab === 'video_stories'
                  ? 'No donor video stories published yet'
                  : 'No community posts match this filter'}
              </p>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                {feedTab === 'following'
                  ? 'Follow SZMC donors, interns, and alumni in the Discover panel to see their stories and milestones here.'
                  : feedTab === 'saved'
                  ? 'Bookmark helpful discussions, donation stories, or official announcements to return to them anytime.'
                  : feedTab === 'video_stories'
                  ? 'Executive admins can publish YouTube donor interviews from the Admin Dashboard under Donor Stories.'
                  : 'Try switching tabs, clearing your search, or be the first to start a meaningful conversation.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {feedTab === 'following' && (
                  <button
                    type="button"
                    onClick={() => setMobilePanel('discover')}
                    className="lg:hidden px-4 py-2 rounded-lg bg-[#761D32] text-white text-xs font-semibold"
                  >
                    Discover SZMC Members
                  </button>
                )}
                {feedTab !== 'for_you' && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedTab('for_you');
                      setCohortFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-lg bg-[var(--bg-inset)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--border-subtle)]/60"
                  >
                    Back to For You
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openComposerWith(feedTab === 'discussions' ? 'discussion' : 'story')}
                  className="px-4 py-2 rounded-lg bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold"
                >
                  Create Post
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const mutuals = getMutualConnections(
                  currentDonor?.id,
                  post.authorId,
                  social.followingMap,
                  donors
                );
                return (
                  <CommunityPostCard
                    key={post.id}
                    post={post}
                    currentDonor={currentDonor}
                    donors={donors}
                    isFollowingAuthor={followingSet.has(post.authorId)}
                    isHighlighted={highlightedPostId === post.id}
                    mutualCount={mutuals.length}
                    onSelectDonor={onSelectDonor}
                    onReact={onReactPost}
                    onBookmark={onBookmarkPost}
                    onShare={onSharePost}
                    onFollowToggle={onFollowToggle}
                    onAddComment={onAddComment}
                    onDeleteComment={onDeleteComment}
                    onDeletePost={onDeletePost}
                    onPinPost={onPinPost}
                    onOpenReport={(p, commentId) => setReportTarget({ post: p, commentId })}
                    onBlockAuthor={onBlockToggle}
                    onPlayVideoStory={setActiveVideoStory}
                    onRequireAuth={onRequireAuth}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Community Discovery, Connections & Safety */}
        <div
          className={`lg:sticky lg:top-20 ${mobilePanel === 'discover' ? 'block' : 'hidden lg:block'}`}
        >
          <CommunityDiscoverySidebar
            currentDonor={currentDonor}
            donors={donors}
            posts={posts}
            certificates={certificates}
            social={social}
            onSelectDonor={onSelectDonor}
            onFollowToggle={onFollowToggle}
            onJumpToPost={handleJumpToPost}
            onOpenBlockedModal={() => setBlockedModalOpen(true)}
            onResolveReport={onResolveReport}
            onRequireAuth={onRequireAuth}
          />
        </div>
      </div>

      {/* Composer Modal */}
      {currentDonor && (
        <CommunityComposerModal
          isOpen={composerOpen}
          onClose={() => setComposerOpen(false)}
          currentDonor={currentDonor}
          donors={donors}
          initialPostType={composerType}
          authToken={authToken}
          onPublish={onCreatePost}
          onGoToBloodRequests={onGoToBloodRequests}
        />
      )}

      {/* Report Post Modal */}
      <ReportPostModal
        target={reportTarget}
        onClose={() => setReportTarget(null)}
        onSubmitReport={onReportPost}
        onGoToBloodRequests={onGoToBloodRequests}
      />

      {/* Blocked Members Management Modal */}
      <BlockedMembersModal
        isOpen={blockedModalOpen}
        onClose={() => setBlockedModalOpen(false)}
        blockedDonorIds={social.blockedDonorIds}
        donors={donors}
        onUnblock={onBlockToggle}
      />

      {/* YouTube Video Story Modal (lazy iframe, zero autoplay) */}
      <VideoStoryModal
        story={activeVideoStory}
        onClose={() => setActiveVideoStory(null)}
        currentDonor={currentDonor}
        onRequireAuth={onRequireAuth}
        onRecordView={onRecordVideoView}
        onToggleLike={(storyId) => onReactPost(storyId, 'like')}
        onShareStory={onShareVideoStory}
        onJumpToFeedPost={
          activeVideoStory && activeVideoStory.showInFeed !== false
            ? (postId) => {
                setActiveVideoStory(null);
                handleJumpToPost(postId);
              }
            : undefined
        }
      />
    </div>
  );
};
