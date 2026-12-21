import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isExecutiveRole } from '../../utils/rolePermissions';
import {
  Award,
  Ban,
  Bookmark,
  Check,
  Clapperboard,
  CornerDownRight,
  Flag,
  Flame,
  HandHeart,
  Heart,
  Lock,
  Megaphone,
  MessageCircle,
  MoreHorizontal,
  Pin,
  Play,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { CommunityComment, CommunityPost, Donor, ReactionType } from '../../types';
import {
  ALL_POST_TYPE_LABELS,
  classifyMemberCohort,
  extractActiveMentionQuery,
  getCohortLabel,
  insertMentionIntoText,
  REACTION_OPTIONS,
  tokenizeMentions,
} from './communityUtils';

import { VideoThumbnail } from './SondhaniOriginalsSection';
import { resolveStoryThumbnailMeta } from '../../data/donorStoriesDefaults';
import { normalizeVideoCategory } from '../../utils/youtubeUtils';

interface CommunityPostCardProps {
  post: CommunityPost;
  currentDonor: Donor | null;
  donors: Donor[];
  isFollowingAuthor: boolean;
  isHighlighted?: boolean;
  mutualCount?: number;
  onSelectDonor: (donor: Donor) => void;
  onReact: (postId: string, reactionType: ReactionType) => void;
  onBookmark: (postId: string) => void;
  onShare: (post: CommunityPost) => void;
  onFollowToggle: (donorId: string) => void;
  onAddComment: (postId: string, text: string, parentId?: string) => Promise<void> | void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onDeletePost: (postId: string) => void;
  onPinPost: (postId: string) => void;
  onOpenReport: (post: CommunityPost, commentId?: string) => void;
  onBlockAuthor: (donorId: string, donorName: string) => void;
  onPlayVideoStory?: (post: CommunityPost) => void;
  onRequireAuth: () => void;
}

export const CommunityPostCard: React.FC<CommunityPostCardProps> = ({
  post,
  currentDonor,
  donors,
  isFollowingAuthor,
  isHighlighted = false,
  mutualCount = 0,
  onSelectDonor,
  onReact,
  onBookmark,
  onShare,
  onFollowToggle,
  onAddComment,
  onDeleteComment,
  onDeletePost,
  onPinPost,
  onOpenReport,
  onBlockAuthor,
  onPlayVideoStory,
  onRequireAuth,
}) => {
  const [showComments, setShowComments] = useState(post.comments.length > 0 && post.comments.length <= 2);
  const [showReactionTray, setShowReactionTray] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<CommunityComment | null>(null);
  const [isSendingComment, setIsSendingComment] = useState(false);

  const isStaff = isExecutiveRole(currentDonor?.role);
  const isOwner = Boolean(currentDonor && currentDonor.id === post.authorId);
  const canDelete = isOwner || isStaff;

  const authorDonor = useMemo(
    () => donors.find((d) => d.id === post.authorId),
    [donors, post.authorId]
  );

  const cohortLabel = useMemo(
    () => getCohortLabel(classifyMemberCohort(post.authorBatch, post.authorRole)),
    [post.authorBatch, post.authorRole]
  );

  const contentTokens = useMemo(() => tokenizeMentions(post.content, donors), [post.content, donors]);

  // Organize comments into top-level and nested replies
  const { topComments, repliesByParent } = useMemo(() => {
    const top: CommunityComment[] = [];
    const byParent = new Map<string, CommunityComment[]>();
    for (const c of post.comments ?? []) {
      if (c.parentId) {
        const list = byParent.get(c.parentId) ?? [];
        list.push(c);
        byParent.set(c.parentId, list);
      } else {
        top.push(c);
      }
    }
    return { topComments: top, repliesByParent: byParent };
  }, [post.comments]);

  const mentionQuery = useMemo(() => extractActiveMentionQuery(commentText), [commentText]);
  const mentionSuggestions = useMemo(() => {
    if (mentionQuery === null) return [];
    return donors
      .filter(
        (d) =>
          d.id !== currentDonor?.id &&
          d.privacyLevel !== 'private' &&
          d.accountStatus !== 'suspended' &&
          (mentionQuery === '' || d.fullName.toLowerCase().includes(mentionQuery))
      )
      .slice(0, 4);
  }, [mentionQuery, donors, currentDonor?.id]);

  const renderReactionIcon = (type: ReactionType, filled = false) => {
    const base = 'w-4 h-4';
    if (type === 'salute') return <Flame className={`${base} ${filled ? 'fill-current' : ''}`} />;
    if (type === 'inspire') return <Sparkles className={`${base} ${filled ? 'fill-current' : ''}`} />;
    if (type === 'support') return <HandHeart className={`${base} ${filled ? 'fill-current' : ''}`} />;
    return <Heart className={`${base} ${filled ? 'fill-current' : ''}`} />;
  };

  const activeReactionMeta = REACTION_OPTIONS.find((r) => r.id === post.userReaction);
  const nonZeroReactions = REACTION_OPTIONS.filter((r) => (post.reactions?.[r.id] ?? 0) > 0);

  const handleOpenProfile = () => {
    if (authorDonor) {
      onSelectDonor(authorDonor);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDonor) {
      onRequireAuth();
      return;
    }
    if (!commentText.trim() || isSendingComment) return;
    setIsSendingComment(true);
    try {
      await onAddComment(post.id, commentText.trim(), replyingTo?.id);
      setCommentText('');
      setReplyingTo(null);
      setShowComments(true);
    } finally {
      setIsSendingComment(false);
    }
  };

  const renderRichText = (text: string) => {
    const tokens = tokenizeMentions(text, donors);
    return tokens.map((tok, idx) =>
      tok.type === 'mention' ? (
        <button
          key={`${tok.donor.id}-${idx}`}
          type="button"
          onClick={() => onSelectDonor(tok.donor)}
          className="font-semibold text-[#761D32] dark:text-[#E27B8C] hover:underline focus-visible:outline-none focus-visible:underline"
        >
          {tok.label}
        </button>
      ) : (
        <React.Fragment key={idx}>{tok.value}</React.Fragment>
      )
    );
  };

  return (
    <motion.article
      id={`community-post-${post.id}`}
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`bg-[var(--bg-surface)] rounded-2xl border transition-all ${
        isHighlighted
          ? 'border-[#761D32] ring-2 ring-[#761D32]/20'
          : post.isPinned || post.postType === 'announcement'
          ? 'border-[#761D32]/35'
          : 'border-[var(--border-subtle)]'
      }`}
    >
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Quiet editorial kicker for pinned / post category */}
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2 min-w-0">
            {post.isPinned && (
              <>
                <span className="inline-flex items-center gap-1 font-semibold text-[#761D32] dark:text-[#E27B8C]">
                  <Pin className="w-3 h-3" />
                  Pinned
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5 font-medium truncate">
              {post.postType === 'announcement' && <Megaphone className="w-3.5 h-3.5 text-[#761D32]" />}
              {post.postType === 'achievement' && <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
              {post.postType === 'volunteer' && <HandHeart className="w-3.5 h-3.5 text-[#4B7564] dark:text-[#8CA69A]" />}
              {post.postType === 'video_story' && <Clapperboard className="w-3.5 h-3.5 text-[#B92F45]" />}
              {ALL_POST_TYPE_LABELS[post.postType] ?? 'Community Update'}
            </span>
            {post.visibility === 'followers' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Lock className="w-3 h-3" />
                  Followers
                </span>
              </>
            )}
          </div>

          <span className="text-[11px] shrink-0">{post.timestamp}</span>
        </div>

        {/* Author Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleOpenProfile}
              disabled={!authorDonor}
              className="relative shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#761D32] rounded-full"
              aria-label={`View ${post.authorName}'s profile`}
            >
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-11 h-11 rounded-full object-cover border border-[var(--border-subtle)] group-hover:opacity-90 transition-opacity"
              />
              {post.authorVerified && (
                <span
                  title="Verified Sondhani Donor"
                  className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#761D32] text-white flex items-center justify-center ring-2 ring-[var(--bg-surface)]"
                >
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleOpenProfile}
                  disabled={!authorDonor}
                  className="text-sm font-bold text-[var(--text-primary)] hover:text-[#761D32] dark:hover:text-[#E27B8C] transition-colors truncate text-left"
                >
                  {post.authorName}
                </button>
                {(post.authorRole === 'admin' || post.authorRole === 'super_admin') && (
                  <span className="text-[11px] font-semibold text-[#761D32] dark:text-[#E27B8C]">
                    · Executive
                  </span>
                )}
              </div>

              <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs text-[var(--text-muted)]">
                <span>{post.authorBatch}</span>
                <span aria-hidden="true">·</span>
                <span>{cohortLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#761D32] dark:text-[#E27B8C]">
                  {post.authorBloodGroup}
                </span>
                {mutualCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{mutualCount} mutual</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right actions: Follow + Safety Menu */}
          <div className="flex items-center gap-1 shrink-0 relative">
            {!isOwner && authorDonor && (
              <button
                type="button"
                onClick={() => (currentDonor ? onFollowToggle(post.authorId) : onRequireAuth())}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[34px] ${
                  isFollowingAuthor
                    ? 'bg-[var(--bg-inset)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)]/50'
                    : 'text-[#761D32] dark:text-[#E27B8C] hover:bg-[#761D32]/10'
                }`}
              >
                {isFollowingAuthor ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMenu((prev) => !prev)}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Post options"
                aria-expanded={showMenu}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 mt-1 w-52 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl py-1.5 z-30 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onShare(post);
                      }}
                      className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>Copy post link</span>
                    </button>

                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMenu(false);
                          onPinPost(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
                      >
                        <Pin className="w-3.5 h-3.5 text-[#761D32]" />
                        <span>{post.isPinned ? 'Unpin from top' : 'Pin to top of feed'}</span>
                      </button>
                    )}

                    {!isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setShowMenu(false);
                            if (!currentDonor) return onRequireAuth();
                            onOpenReport(post);
                          }}
                          className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
                        >
                          <Flag className="w-3.5 h-3.5 text-amber-600" />
                          <span>Report post</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowMenu(false);
                            if (!currentDonor) return onRequireAuth();
                            onBlockAuthor(post.authorId, post.authorName);
                          }}
                          className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[#B92F45] hover:bg-[#B92F45]/10"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Block {post.authorName.split(' ')[0]}</span>
                        </button>
                      </>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMenu(false);
                          onDeletePost(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[#B92F45] hover:bg-[#B92F45]/10 border-t border-[var(--border-subtle)] mt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete post</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Automatic Verified Recognition Highlight */}
        {(post.achievementTitle || (post.donationNumber && post.donationNumber > 0)) && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)] border-l-[3px] border-[#761D32] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              {post.achievementTitle ? (
                <Award className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#761D32] shrink-0" />
              )}
              <span className="font-semibold text-[var(--text-primary)]">
                {post.achievementTitle
                  ? `Verified Milestone · ${post.achievementTitle}`
                  : `Verified Donation #${String(post.donationNumber).padStart(2, '0')}`}
              </span>
            </div>
            {post.achievementTitle && post.donationNumber && (
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                Donation #{String(post.donationNumber).padStart(2, '0')}
              </span>
            )}
          </div>
        )}

        {/* Body Content */}
        <p className="text-[15px] leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
          {contentTokens.map((tok, idx) =>
            tok.type === 'mention' ? (
              <button
                key={`${tok.donor.id}-${idx}`}
                type="button"
                onClick={() => onSelectDonor(tok.donor)}
                className="font-semibold text-[#761D32] dark:text-[#E27B8C] hover:underline focus-visible:outline-none focus-visible:underline"
              >
                {tok.label}
              </button>
            ) : (
              <React.Fragment key={idx}>{tok.value}</React.Fragment>
            )
          )}
        </p>

        {/* Media Attachment / Video Story Card */}
        {post.postType === 'video_story' && post.videoId ? (() => {
          const thumbMeta = resolveStoryThumbnailMeta(post);
          return (
            <button
              type="button"
              onClick={() => onPlayVideoStory?.(post)}
              className="group relative block w-full text-left rounded-xl overflow-hidden border border-[#EBC9D5] dark:border-white/10 bg-[#240B13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A31434] cursor-pointer"
            >
              <div className="relative aspect-video w-full">
                <VideoThumbnail
                  customThumbnailUrl={thumbMeta.src}
                  videoId={post.videoId}
                  title={post.videoTitle || 'Sondhani Donor Story'}
                  objectPosition={thumbMeta.objectPosition}
                  mirrorX={thumbMeta.mirrorX}
                  overlayLine1={post.overlayLine1}
                  overlayLine2={post.overlayLine2}
                  overlayAccent={post.overlayAccent}
                  showOverlayText={post.showOverlayText}
                  duration={post.videoDuration}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center z-10">
                  <span className="w-13 h-13 rounded-full bg-black/55 backdrop-blur-[2px] border border-white/25 group-hover:bg-[#B91026] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-200 group-hover:scale-110">
                    <Play className="w-5.5 h-5.5 fill-white ml-0.5" />
                  </span>
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-white space-y-0.5 pr-16">
                  <p className="text-[11px] font-medium text-rose-100/95">
                    Sondhani Originals · {normalizeVideoCategory(post.videoCategory)}
                  </p>
                  <h4 className="font-jakarta text-sm sm:text-base font-extrabold leading-snug text-white line-clamp-1">
                    {post.videoTitle || 'Donor Story'}
                  </h4>
                  <p className="text-[11px] text-white/85">
                    {post.videoDonorName || post.authorName}
                    <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
                    <span className="tabular-nums">{post.videoDonorBatch || post.authorBatch}</span>
                  </p>
                </div>
              </div>
            </button>
          );
        })() : post.imageUrl ? (
          <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)]">
            <img
              src={post.imageUrl}
              alt={`${post.authorName}'s community post`}
              loading="lazy"
              className="w-full max-h-[420px] object-cover"
            />
          </div>
        ) : null}

        {/* Quiet Engagement Summary Line */}
        {(post.likesCount > 0 || post.comments.length > 0) && (
          <div className="flex items-center justify-between gap-3 pt-1 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2 flex-wrap">
              {nonZeroReactions.length > 0 ? (
                <div className="flex items-center gap-2">
                  {nonZeroReactions.map((r) => (
                    <span key={r.id} className="inline-flex items-center gap-1">
                      <span className={r.activeColor}>{renderReactionIcon(r.id, true)}</span>
                      <span className="font-mono text-[11px]">{post.reactions?.[r.id] ?? 0}</span>
                    </span>
                  ))}
                </div>
              ) : (
                post.likesCount > 0 && (
                  <span>
                    {post.likesCount} {post.likesCount === 1 ? 'reaction' : 'reactions'}
                  </span>
                )
              )}
            </div>

            {post.comments.length > 0 && (
              <button
                type="button"
                onClick={() => setShowComments((prev) => !prev)}
                className="hover:text-[var(--text-primary)] transition-colors"
              >
                {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
              </button>
            )}
          </div>
        )}

        {/* Thumb-Friendly Action Bar */}
        <div className="pt-2 border-t border-[var(--border-subtle)] relative">
          {/* Floating Reaction Picker Tray */}
          <AnimatePresence>
            {showReactionTray && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="absolute left-0 -top-12 z-20 flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-lg"
              >
                {REACTION_OPTIONS.map((opt) => {
                  const isSelected = post.userReaction === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setShowReactionTray(false);
                        if (!currentDonor) return onRequireAuth();
                        onReact(post.id, opt.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[#761D32]/10 ' + opt.activeColor
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className={opt.activeColor}>{renderReactionIcon(opt.id, isSelected)}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => setShowReactionTray((prev) => !prev)}
              onDoubleClick={() => {
                setShowReactionTray(false);
                if (!currentDonor) return onRequireAuth();
                onReact(post.id, post.userReaction ?? 'like');
              }}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                activeReactionMeta
                  ? `${activeReactionMeta.activeColor} bg-[#761D32]/6`
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
            >
              {renderReactionIcon(post.userReaction ?? 'like', Boolean(post.userReaction))}
              <span className="truncate">{activeReactionMeta ? activeReactionMeta.label : 'React'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowComments((prev) => !prev)}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                showComments
                  ? 'text-[var(--text-primary)] bg-[var(--bg-inset)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Comment</span>
            </button>

            <button
              type="button"
              onClick={() => onShare(post)}
              className="min-h-[42px] px-2 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => (currentDonor ? onBookmark(post.id) : onRequireAuth())}
              className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                post.isBookmarked
                  ? 'text-[#761D32] dark:text-[#E27B8C] bg-[#761D32]/6'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
              <span>{post.isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Threaded Comments Drawer */}
        <AnimatePresence initial={false}>
          {showComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                {topComments.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-1">
                    No comments yet. Share an encouraging note or ask a question.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {topComments.map((comment) => {
                      const replies = repliesByParent.get(comment.id) ?? [];
                      const commentDonor = comment.authorId
                        ? donors.find((d) => d.id === comment.authorId)
                        : undefined;
                      const canDelComment =
                        Boolean(currentDonor && comment.authorId === currentDonor.id) || isOwner || isStaff;

                      return (
                        <div key={comment.id} className="space-y-2">
                          <div className="flex items-start gap-2.5">
                            <button
                              type="button"
                              disabled={!commentDonor}
                              onClick={() => commentDonor && onSelectDonor(commentDonor)}
                              className="shrink-0 mt-0.5"
                            >
                              <img
                                src={comment.authorAvatar}
                                alt={comment.authorName}
                                className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)]"
                              />
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)]">
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                  <div className="flex items-center gap-1.5 min-w-0 text-xs">
                                    <button
                                      type="button"
                                      disabled={!commentDonor}
                                      onClick={() => commentDonor && onSelectDonor(commentDonor)}
                                      className="font-bold text-[var(--text-primary)] hover:text-[#761D32] truncate"
                                    >
                                      {comment.authorName}
                                    </button>
                                    {comment.authorVerified && (
                                      <ShieldCheck className="w-3 h-3 text-[#761D32] shrink-0" />
                                    )}
                                    {comment.authorBatch && (
                                      <span className="text-[11px] text-[var(--text-muted)] truncate">
                                        · {comment.authorBatch}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                                    {comment.timestamp}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-[13px] text-[var(--text-primary)] leading-relaxed break-words">
                                  {renderRichText(comment.content)}
                                </p>
                              </div>

                              <div className="mt-1 pl-2 flex items-center gap-3 text-[11px] font-semibold text-[var(--text-muted)]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!currentDonor) return onRequireAuth();
                                    setReplyingTo(comment);
                                    setCommentText(`@${comment.authorName} `);
                                  }}
                                  className="hover:text-[#761D32] transition-colors"
                                >
                                  Reply
                                </button>
                                {canDelComment && (
                                  <button
                                    type="button"
                                    onClick={() => onDeleteComment(post.id, comment.id)}
                                    className="hover:text-[#B92F45] transition-colors"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Nested Replies */}
                          {replies.length > 0 && (
                            <div className="ml-8 pl-3 border-l border-[var(--border-subtle)] space-y-2">
                              {replies.map((reply) => {
                                const replyDonor = reply.authorId
                                  ? donors.find((d) => d.id === reply.authorId)
                                  : undefined;
                                const canDelReply =
                                  Boolean(currentDonor && reply.authorId === currentDonor.id) || isOwner || isStaff;

                                return (
                                  <div key={reply.id} className="flex items-start gap-2">
                                    <button
                                      type="button"
                                      disabled={!replyDonor}
                                      onClick={() => replyDonor && onSelectDonor(replyDonor)}
                                      className="shrink-0 mt-0.5"
                                    >
                                      <img
                                        src={reply.authorAvatar}
                                        alt={reply.authorName}
                                        className="w-7 h-7 rounded-full object-cover border border-[var(--border-subtle)]"
                                      />
                                    </button>
                                    <div className="flex-1 min-w-0">
                                      <div className="px-3 py-2 rounded-xl bg-[var(--bg-inset)]/80">
                                        <div className="flex items-center justify-between gap-2 mb-0.5">
                                          <div className="flex items-center gap-1 min-w-0 text-xs">
                                            <button
                                              type="button"
                                              disabled={!replyDonor}
                                              onClick={() => replyDonor && onSelectDonor(replyDonor)}
                                              className="font-bold text-[var(--text-primary)] hover:text-[#761D32] truncate"
                                            >
                                              {reply.authorName}
                                            </button>
                                            {reply.authorVerified && (
                                              <ShieldCheck className="w-3 h-3 text-[#761D32] shrink-0" />
                                            )}
                                          </div>
                                          <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                                            {reply.timestamp}
                                          </span>
                                        </div>
                                        <p className="text-xs text-[var(--text-primary)] leading-relaxed break-words">
                                          {renderRichText(reply.content)}
                                        </p>
                                      </div>
                                      <div className="mt-0.5 pl-2 flex items-center gap-3 text-[11px] font-semibold text-[var(--text-muted)]">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (!currentDonor) return onRequireAuth();
                                            setReplyingTo(comment);
                                            setCommentText(`@${reply.authorName} `);
                                          }}
                                          className="hover:text-[#761D32] transition-colors"
                                        >
                                          Reply
                                        </button>
                                        {canDelReply && (
                                          <button
                                            type="button"
                                            onClick={() => onDeleteComment(post.id, reply.id)}
                                            className="hover:text-[#B92F45] transition-colors"
                                          >
                                            Delete
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Comment / Reply Input */}
                <form onSubmit={handleSubmitComment} className="space-y-1.5 pt-1">
                  {replyingTo && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[var(--bg-inset)] text-[11px] text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <CornerDownRight className="w-3 h-3 text-[#761D32]" />
                        Replying to <strong className="text-[var(--text-primary)]">{replyingTo.authorName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTo(null);
                          setCommentText('');
                        }}
                        className="p-0.5 hover:text-[var(--text-primary)]"
                        aria-label="Cancel reply"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={600}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={
                        currentDonor
                          ? replyingTo
                            ? `Reply to ${replyingTo.authorName} (use @ to mention)...`
                            : 'Write a supportive comment or @mention a donor...'
                          : 'Sign in to join the conversation...'
                      }
                      onFocus={() => {
                        if (!currentDonor) onRequireAuth();
                      }}
                      className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#761D32]"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim() || isSendingComment}
                      className="min-h-[42px] min-w-[42px] px-3.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] disabled:opacity-45 text-white flex items-center justify-center transition-colors shrink-0"
                      aria-label="Send comment"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                  {mentionSuggestions.length > 0 && (
                    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-md overflow-hidden divide-y divide-[var(--border-subtle)]">
                      {mentionSuggestions.map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => setCommentText((prev) => insertMentionIntoText(prev, member.fullName))}
                          className="w-full px-3 py-2 flex items-center gap-2 text-left hover:bg-[var(--bg-inset)] text-xs"
                        >
                          <img
                            src={member.avatarUrl}
                            alt={member.fullName}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span className="font-semibold text-[var(--text-primary)] truncate">{member.fullName}</span>
                          <span className="text-[11px] text-[var(--text-muted)] ml-auto shrink-0">
                            {member.batch} · {member.bloodGroup}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
};
