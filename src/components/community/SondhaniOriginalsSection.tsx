import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clapperboard,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  MessageSquare,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { CommunityPost, Donor } from '../../types';
import {
  buildCustomWatchShareUrl,
  buildFacebookSharerUrl,
  buildStoryShareUrl,
  formatCompactCount,
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeWatchUrl,
  getVideoThumbnailUrl,
  normalizeVideoCategory,
  VIDEO_STORY_CATEGORIES,
  type VideoOverlayAccent,
} from '../../utils/youtubeUtils';
import { resolveStoryThumbnailMeta } from '../../data/donorStoriesDefaults';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

const OBJECT_POS_CLASS: Record<string, string> = {
  'center top': 'object-top',
  'center center': 'object-center',
  'center bottom': 'object-bottom',
  '58% 22%': 'object-[58%_22%]',
};

const ACCENT_STYLES: Record<VideoOverlayAccent, { line2: string; stroke: string }> = {
  red: { line2: 'text-[#F04458]', stroke: '#E11D48' },
  yellow: { line2: 'text-[#F9CB40]', stroke: '#F59E0B' },
  pink: { line2: 'text-[#F4728A]', stroke: '#F43F5E' },
  white: { line2: 'text-white', stroke: '#FFFFFF' },
};

interface VideoThumbnailProps {
  customThumbnailUrl?: string;
  videoId?: string;
  title: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  mirrorX?: boolean;
  overlayLine1?: string;
  overlayLine2?: string;
  overlayAccent?: VideoOverlayAccent;
  showOverlayText?: boolean;
  duration?: string;
}

/** Resilient lazy-loaded thumbnail: Custom/Starter -> YouTube hqdefault -> mqdefault -> styled crimson fallback */
export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  customThumbnailUrl,
  videoId,
  title,
  className = '',
  imgClassName = '',
  objectPosition = 'center center',
  mirrorX = false,
  overlayLine1,
  overlayLine2,
  overlayAccent = 'red',
  showOverlayText = true,
  duration,
}) => {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const primary = getVideoThumbnailUrl(customThumbnailUrl, videoId);
    if (primary) list.push(primary);
    if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      const hq = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const mq = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
      if (!list.includes(hq)) list.push(hq);
      if (!list.includes(mq)) list.push(mq);
    }
    return list;
  }, [customThumbnailUrl, videoId]);

  const [attemptIdx, setAttemptIdx] = useState(0);

  useEffect(() => {
    setAttemptIdx(0);
  }, [candidates]);

  const activeSrc = candidates[attemptIdx];
  const hasOverlay = showOverlayText !== false && Boolean(overlayLine1?.trim() || overlayLine2?.trim());
  const accent = ACCENT_STYLES[overlayAccent] ?? ACCENT_STYLES.red;
  const posClass = OBJECT_POS_CLASS[objectPosition] ?? 'object-center';

  return (
    <div className={`relative overflow-hidden bg-[#2D0E18] ${className}`}>
      {activeSrc ? (
        <img
          src={activeSrc}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setAttemptIdx((idx) => idx + 1)}
          className={`w-full h-full object-cover ${posClass} ${mirrorX ? '-scale-x-100' : ''} ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#5E0A20] via-[#8E1432] to-[#B8284C] text-white p-4 text-center">
          <Clapperboard className="w-8 h-8 opacity-80 mb-2" />
          <p className="text-xs font-semibold leading-snug line-clamp-2 max-w-[85%] opacity-95">
            {title}
          </p>
        </div>
      )}

      {/* Subtle right-side scrim when brush-script overlay text is active */}
      {hasOverlay && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0.28)_52%,rgba(0,0,0,0.62)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[56%] flex flex-col items-center justify-center pr-3 sm:pr-4 text-center select-none"
          >
            <div className="-rotate-[6deg] flex flex-col items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {overlayLine1 && (
                <span className="font-['Caveat',cursive] font-bold text-white text-[20px] sm:text-[24px] md:text-[22px] xl:text-[26px] leading-[0.95] tracking-tight whitespace-nowrap">
                  {overlayLine1}
                </span>
              )}
              {overlayLine2 && (
                <span
                  className={`font-['Caveat',cursive] font-bold ${accent.line2} text-[22px] sm:text-[27px] md:text-[24px] xl:text-[30px] leading-[0.95] tracking-tight whitespace-nowrap mt-0.5`}
                >
                  {overlayLine2}
                </span>
              )}
              <svg
                viewBox="0 0 120 12"
                fill="none"
                className="w-[78%] max-w-[125px] h-3 mt-0.5 opacity-95"
              >
                <path
                  d="M4 9 C 34 3, 82 2.5, 116 7"
                  stroke={accent.stroke}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </>
      )}

      {/* Optional duration badge */}
      {duration && duration.trim() && (
        <span className="absolute bottom-2 right-2 z-10 rounded-[6px] bg-black/82 backdrop-blur-xs px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums tracking-wide shadow-sm">
          {duration.trim()}
        </span>
      )}
    </div>
  );
};

interface VideoStoryModalProps {
  story: CommunityPost | null;
  onClose: () => void;
  onJumpToFeedPost?: (postId: string) => void;
  onRecordView?: (storyId: string) => void;
  onToggleLike?: (storyId: string) => void;
  onShareStory?: (story: CommunityPost) => void;
  currentDonor?: Donor | null;
  onRequireAuth?: () => void;
}

/** Distraction-free YouTube embed modal (mounts iframe only when open, zero autoplay) */
export const VideoStoryModal: React.FC<VideoStoryModalProps> = ({
  story,
  onClose,
  onJumpToFeedPost,
  onRecordView,
  onToggleLike,
  onShareStory,
  currentDonor,
  onRequireAuth,
}) => {
  useModalScrollLock(Boolean(story));
  const viewedIdRef = useRef<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!story) {
      viewedIdRef.current = null;
      return;
    }
    if (viewedIdRef.current !== story.id) {
      viewedIdRef.current = story.id;
      onRecordView?.(story.id);
    }
  }, [story, onRecordView]);

  useEffect(() => {
    if (!story) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [story, onClose]);

  if (!story) return null;

  const embedUrl = getSafeYouTubeEmbedUrl(story.videoId);
  const watchUrl = getSafeYouTubeWatchUrl(story.videoId, story.videoUrl);
  const title = story.videoTitle || 'Sondhani Donor Story';
  const donorName = story.videoDonorName || story.authorName;
  const donorBatch = story.videoDonorBatch || story.authorBatch;
  const category = normalizeVideoCategory(story.videoCategory);
  const isLiked = Boolean(story.hasLiked || story.userReaction);

  const isTransientWatch = story.id.startsWith('shared-watch-');
  const shareOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sondhani.org';
  const canonicalShareUrl = isTransientWatch && story.videoId
    ? buildCustomWatchShareUrl(shareOrigin, story.videoId, title)
    : buildStoryShareUrl(shareOrigin, story.id);
  const facebookShareHref = buildFacebookSharerUrl(canonicalShareUrl);

  const handleLikeClick = () => {
    if (!currentDonor && onRequireAuth) {
      onRequireAuth();
      return;
    }
    onToggleLike?.(story.id);
  };

  const handleShareClick = () => {
    if (!isTransientWatch && onShareStory) {
      onShareStory(story);
    } else if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(canonicalShareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-story-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[22px] bg-[#FFFFFF] dark:bg-[#191118] border border-[#F0CED9] dark:border-white/15 shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[#F2DFE6] dark:border-white/10">
          <div className="flex items-center gap-2 min-w-0 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-[#961230] dark:text-[#FF8DA6] whitespace-nowrap">
              <Clapperboard className="w-3.5 h-3.5" />
              Sondhani Originals
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              ·
            </span>
            <span className="text-[var(--text-muted)] truncate">{category}</span>
            {story.videoDuration && (
              <>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="tabular-nums text-[var(--text-muted)]">{story.videoDuration}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-9 h-9 rounded-full bg-[#FDF0F4] dark:bg-white/10 text-[#8F112E] dark:text-[#F8BAC8] hover:bg-[#F7DCE6] dark:hover:bg-white/15 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 16:9 YouTube Player (no autoplay) */}
        <div className="relative w-full aspect-video bg-black">
          {embedUrl ? (
            <iframe
              key={story.id}
              src={embedUrl}
              title={title}
              className="w-full h-full border-0"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br from-[#3C0715] to-[#1A080D] space-y-3">
              <Clapperboard className="w-10 h-10 text-[#FF8DA6]" />
              <p className="text-sm font-semibold">This YouTube video link is unavailable or invalid.</p>
              {watchUrl && (
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B92F45] text-white text-xs font-semibold hover:brightness-110"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Metadata & Actions */}
        <div className="p-4 sm:p-6 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <h2
                id="video-story-modal-title"
                className="font-jakarta text-lg sm:text-xl font-bold text-[#181624] dark:text-white leading-snug"
              >
                {title}
                {story.videoSeriesLabel && (
                  <span className="text-[#8E929E] font-normal">
                    {' '}
                    | {story.videoSeriesLabel}
                  </span>
                )}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                <span className="font-semibold text-[#761D32] dark:text-[#F4A5B5]">{donorName}</span>
                <span aria-hidden="true">•</span>
                <span className="tabular-nums">{donorBatch}</span>
                <span aria-hidden="true">•</span>
                <span>{category}</span>
              </div>
            </div>

            {!isTransientWatch && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {formatCompactCount(story.viewsCount)} views
                </span>
                <span aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1">
                  <Heart
                    className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#B91026] text-[#B91026]' : ''}`}
                  />
                  {formatCompactCount(story.likesCount)} likes
                </span>
              </div>
            )}
          </div>

          {story.content && (
            <p className="text-sm text-[var(--text-primary)]/90 leading-relaxed whitespace-pre-wrap">
              {story.content}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F2DFE6] dark:border-white/10">
            {onToggleLike && !isTransientWatch && (
              <button
                type="button"
                onClick={handleLikeClick}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors min-h-[38px] cursor-pointer ${
                  isLiked
                    ? 'bg-[#B91026] text-white'
                    : 'bg-[#FCECEF] dark:bg-white/10 text-[#B91026] dark:text-[#FF95A8] hover:bg-[#F8D8DE] dark:hover:bg-white/15'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-white' : ''}`} />
                <span>{isLiked ? 'Liked' : 'Like Story'}</span>
              </button>
            )}
            <a
              href={facebookShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors min-h-[38px]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.6v3h2.7v8h3.2z" />
              </svg>
              <span>Share on Facebook</span>
            </a>
            <button
              type="button"
              onClick={handleShareClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E4C0CD] dark:border-white/15 text-[#761D32] dark:text-[#F8BAC8] hover:bg-[#FFF0F4] dark:hover:bg-white/10 text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied' : 'Copy Share Link'}</span>
            </button>
            {watchUrl && (
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold transition-colors min-h-[38px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Watch on YouTube</span>
              </a>
            )}
            {onJumpToFeedPost && !isTransientWatch && story.showInFeed !== false && story.isPublished !== false && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToFeedPost(story.id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E4C0CD] dark:border-white/15 text-[#761D32] dark:text-[#F8BAC8] hover:bg-[#FFF0F4] dark:hover:bg-white/10 text-xs font-semibold transition-colors min-h-[38px] cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discuss in Feed</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ExploreAllModalProps {
  open: boolean;
  stories: CommunityPost[];
  onClose: () => void;
  onPlayStory: (story: CommunityPost) => void;
}

export const ExploreAllStoriesModal: React.FC<ExploreAllModalProps> = ({
  open,
  stories,
  onClose,
  onPlayStory,
}) => {
  const [category, setCategory] = useState<string>('All Stories');
  const [query, setQuery] = useState('');

  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      const cat = normalizeVideoCategory(s.videoCategory);
      if (category !== 'All Stories' && cat !== category) return false;
      if (!q) return true;
      const hay = `${s.videoTitle ?? ''} ${s.videoSeriesLabel ?? ''} ${s.videoDonorName ?? ''} ${s.videoDonorBatch ?? ''} ${cat} ${s.content}`.toLowerCase();
      return hay.includes(q);
    });
  }, [stories, category, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="explore-stories-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden rounded-[24px] bg-white dark:bg-[#191118] border border-[#F0CED9] dark:border-white/15 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#F2DFE6] dark:border-white/10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A31434] dark:text-[#FF8DA6]">
              Sondhani Originals
            </p>
            <h2
              id="explore-stories-title"
              className="font-jakarta text-lg sm:text-xl font-bold text-[#181624] dark:text-white"
            >
              All Donor Video Stories ({stories.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close all stories"
            className="w-9 h-9 rounded-full bg-[#FDF0F4] dark:bg-white/10 text-[#8F112E] dark:text-[#F8BAC8] hover:bg-[#F7DCE6] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#F2DFE6] dark:border-white/10 space-y-2.5 bg-[#FFF9FB] dark:bg-[#1E141C]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stories by title, donor name, batch, or category..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#150E14] border border-[#E8CED7] dark:border-white/15 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9E1635]"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {['All Stories', ...VIDEO_STORY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#B91026] text-white'
                    : 'bg-[#F1F2F4] dark:bg-white/10 text-[#3B3946] dark:text-[#D5C3CD] hover:bg-[#E5E7EB]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No stories match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All Stories');
                  setQuery('');
                }}
                className="text-xs font-semibold text-[#961230] dark:text-[#FF8DA6] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((story) => {
                const thumbMeta = resolveStoryThumbnailMeta(story);
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onPlayStory(story);
                    }}
                    className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#22151E] border border-[#EAECEF] dark:border-white/10 hover:border-[#B91026]/45 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col shadow-xs"
                  >
                    <div className="relative aspect-video w-full">
                      <VideoThumbnail
                        customThumbnailUrl={thumbMeta.src}
                        videoId={story.videoId}
                        title={story.videoTitle || 'Donor Story'}
                        objectPosition={thumbMeta.objectPosition}
                        mirrorX={thumbMeta.mirrorX}
                        overlayLine1={story.overlayLine1}
                        overlayLine2={story.overlayLine2}
                        overlayAccent={story.overlayAccent}
                        showOverlayText={story.showOverlayText}
                        duration={story.videoDuration}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-black/55 backdrop-blur-[2px] border border-white/25 group-hover:bg-[#B91026] text-white flex items-center justify-center shadow-lg transition-all duration-200 group-hover:scale-110">
                          <Play className="w-4.5 h-4.5 fill-white ml-0.5" />
                        </span>
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#1A1624] dark:text-white leading-snug line-clamp-2">
                          {story.videoTitle || 'Donor Story'}
                          {story.videoSeriesLabel && (
                            <span className="font-normal text-[#9094A0]">
                              {' '}
                              | {story.videoSeriesLabel}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                          {story.videoDonorName || story.authorName} •{' '}
                          <span className="tabular-nums">{story.videoDonorBatch || story.authorBatch}</span>
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[var(--text-muted)] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Eye className="w-3 h-3" />
                          {formatCompactCount(story.viewsCount)}
                          <span aria-hidden="true">·</span>
                          <Heart className="w-3 h-3" />
                          {formatCompactCount(story.likesCount)}
                        </span>
                        <span className="font-semibold text-[#B91026] dark:text-[#FF8DA6]">
                          Watch Now →
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface SondhaniOriginalsSectionProps {
  stories: CommunityPost[];
  isAdmin?: boolean;
  onPlayStory: (story: CommunityPost) => void;
  onOpenAdminStories?: () => void;
  onOpenFullGallery?: () => void;
}

export const SondhaniOriginalsSection: React.FC<SondhaniOriginalsSectionProps> = ({
  stories,
  isAdmin = false,
  onPlayStory,
  onOpenAdminStories,
  onOpenFullGallery,
}) => {
  const [exploreOpen, setExploreOpen] = useState(false);

  const publishedStories = useMemo(
    () =>
      stories.filter(
        (p) => p.postType === 'video_story' && p.isPublished !== false && Boolean(p.videoId)
      ),
    [stories]
  );

  const featuredStory = useMemo(() => {
    if (publishedStories.length === 0) return null;
    return publishedStories.find((s) => s.isFeaturedStory) ?? publishedStories[0];
  }, [publishedStories]);

  const secondaryStories = useMemo(() => {
    if (!featuredStory) return [];
    return publishedStories.filter((s) => s.id !== featuredStory.id).slice(0, 6);
  }, [publishedStories, featuredStory]);

  if (!featuredStory) {
    if (!isAdmin) return null;
    return (
      <section
        aria-label="Sondhani Originals"
        className="rounded-2xl border border-[#F0D2DC] dark:border-white/10 bg-[linear-gradient(135deg,#FFF7FA_0%,#FCE8EE_100%)] dark:bg-[linear-gradient(135deg,#1D1219_0%,#2A131F_100%)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#9E1635] dark:text-[#FF8DA6]">
            <Clapperboard className="w-3.5 h-3.5" />
            <span>Sondhani Originals · Stories Behind Every Drop</span>
          </div>
          <p className="text-sm font-bold text-[#1A1624] dark:text-white">
            No donor video stories published yet
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Add a YouTube link in Admin Dashboard → Donor Stories to feature it here and in the feed.
          </p>
        </div>
        {onOpenAdminStories && (
          <button
            type="button"
            onClick={onOpenAdminStories}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#761D32] hover:bg-[#5E1627] text-white text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            <span>Manage Video Stories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </section>
    );
  }

  const featuredThumb = resolveStoryThumbnailMeta(featuredStory);

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        aria-labelledby="sondhani-originals-heading"
        className="relative overflow-hidden rounded-2xl border border-[#F0CFDA] dark:border-[#9E3552]/35 bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF6F9_65%,#FCE7EE_100%)] dark:bg-[linear-gradient(180deg,#1A1118_0%,#21121B_68%,#2C1320_100%)] p-4 sm:p-5 space-y-4 shadow-[0_10px_28px_-18px_rgba(140,16,44,0.28)]"
      >
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#A11334] dark:text-[#FF8DA6]">
              <Clapperboard className="w-3.5 h-3.5 shrink-0" />
              <span>Sondhani Originals</span>
            </div>
            <h2
              id="sondhani-originals-heading"
              className="font-jakarta text-base sm:text-lg font-extrabold tracking-tight text-[#171622] dark:text-white"
            >
              Stories Behind Every Drop
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setExploreOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-white/10 border border-[#EBC7D4] dark:border-white/15 text-xs font-semibold text-[#8A102C] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-white/15 transition-colors whitespace-nowrap min-h-[34px] cursor-pointer"
            >
              <span>Search ({publishedStories.length})</span>
            </button>
            {onOpenFullGallery && (
              <button
                type="button"
                onClick={onOpenFullGallery}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#B91026] hover:bg-[#9D0D20] text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[34px] cursor-pointer shadow-xs"
              >
                <span>Open Full Gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Featured Cinematic Card */}
        <button
          type="button"
          onClick={() => onPlayStory(featuredStory)}
          className="group relative block w-full text-left rounded-2xl overflow-hidden border border-[#EBC9D5] dark:border-white/10 bg-[#240B13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A31434] cursor-pointer"
        >
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full">
            <VideoThumbnail
              customThumbnailUrl={featuredThumb.src}
              videoId={featuredStory.videoId}
              title={featuredStory.videoTitle || 'Featured Donor Story'}
              objectPosition={featuredThumb.objectPosition}
              mirrorX={featuredThumb.mirrorX}
              duration={featuredStory.videoDuration}
              showOverlayText={false}
              className="w-full h-full"
              imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

            {/* Prominent Center Play Button */}
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#B91026]/95 group-hover:bg-[#9D0D20] text-white flex items-center justify-center shadow-[0_12px_32px_rgba(185,16,38,0.55)] ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-110">
                <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white ml-1" />
              </span>
            </span>

            {/* Bottom Metadata Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-medium text-rose-100/95">
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Sparkles className="w-3 h-3 text-rose-300" />
                  Featured Original
                </span>
                <span aria-hidden="true">·</span>
                <span>{normalizeVideoCategory(featuredStory.videoCategory)}</span>
              </div>
              <h3 className="font-jakarta text-base sm:text-xl font-extrabold leading-snug tracking-tight text-white line-clamp-2 max-w-2xl">
                {featuredStory.videoTitle || 'Donor Story'}
              </h3>
              <p className="text-xs text-white/85 flex flex-wrap items-center gap-x-2 tabular-nums">
                <span>
                  {featuredStory.videoDonorName || featuredStory.authorName} ·{' '}
                  {featuredStory.videoDonorBatch || featuredStory.authorBatch}
                </span>
                <span aria-hidden="true" className="opacity-50">|</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {formatCompactCount(featuredStory.viewsCount)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {formatCompactCount(featuredStory.likesCount)}
                </span>
              </p>
            </div>
          </div>
        </button>

        {/* Horizontal Story Strip */}
        {secondaryStories.length > 0 && (
          <div className="flex items-stretch gap-3 overflow-x-auto pb-1 no-scrollbar">
            {secondaryStories.map((story) => {
              const thumbMeta = resolveStoryThumbnailMeta(story);
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onPlayStory(story)}
                  className="group shrink-0 w-[216px] sm:w-[234px] text-left rounded-xl overflow-hidden bg-white/95 dark:bg-[#23151E] border border-[#EED3DC] dark:border-white/10 hover:border-[#B91026]/50 transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video w-full">
                    <VideoThumbnail
                      customThumbnailUrl={thumbMeta.src}
                      videoId={story.videoId}
                      title={story.videoTitle || 'Donor Story'}
                      objectPosition={thumbMeta.objectPosition}
                      mirrorX={thumbMeta.mirrorX}
                      overlayLine1={story.overlayLine1}
                      overlayLine2={story.overlayLine2}
                      overlayAccent={story.overlayAccent}
                      showOverlayText={story.showOverlayText}
                      duration={story.videoDuration}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                      <span className="w-9 h-9 rounded-full bg-black/55 border border-white/25 group-hover:bg-[#B91026] text-white flex items-center justify-center shadow-md transition-all duration-200 group-hover:scale-110">
                        <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                      </span>
                    </span>
                  </div>
                  <div className="p-2.5 space-y-0.5 flex-1">
                    <h4 className="text-xs font-bold text-[#1A1624] dark:text-white leading-snug line-clamp-1">
                      {story.videoTitle || 'Donor Story'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {story.videoDonorName || story.authorName} ·{' '}
                      <span className="tabular-nums">{story.videoDonorBatch || story.authorBatch}</span>
                    </p>
                    <div className="flex items-center gap-2 text-[10.5px] text-[var(--text-muted)] tabular-nums pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {formatCompactCount(story.viewsCount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {formatCompactCount(story.likesCount)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </motion.section>

      <ExploreAllStoriesModal
        open={exploreOpen}
        stories={publishedStories}
        onClose={() => setExploreOpen(false)}
        onPlayStory={onPlayStory}
      />
    </>
  );
};
