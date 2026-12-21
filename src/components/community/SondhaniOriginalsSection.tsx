import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clapperboard,
  ExternalLink,
  MessageSquare,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { CommunityPost } from '../../types';
import {
  getSafeYouTubeEmbedUrl,
  getSafeYouTubeWatchUrl,
  getVideoThumbnailUrl,
  VIDEO_STORY_CATEGORIES,
} from '../../utils/youtubeUtils';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface VideoThumbnailProps {
  customThumbnailUrl?: string;
  videoId?: string;
  title: string;
  className?: string;
  imgClassName?: string;
}

/** Resilient lazy-loaded thumbnail: Custom -> YouTube hqdefault -> mqdefault -> styled crimson fallback */
export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  customThumbnailUrl,
  videoId,
  title,
  className = '',
  imgClassName = '',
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

  if (!activeSrc) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#5E0A20] via-[#8E1432] to-[#B8284C] text-white p-4 text-center ${className}`}
      >
        <Clapperboard className="w-8 h-8 opacity-80 mb-2" />
        <p className="text-xs font-semibold leading-snug line-clamp-2 max-w-[85%] opacity-95">
          {title}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#2D0E18] ${className}`}>
      <img
        src={activeSrc}
        alt={title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setAttemptIdx((idx) => idx + 1)}
        className={`w-full h-full object-cover object-center ${imgClassName}`}
      />
    </div>
  );
};

interface VideoStoryModalProps {
  story: CommunityPost | null;
  onClose: () => void;
  onJumpToFeedPost?: (postId: string) => void;
}

/** Distraction-free YouTube embed modal (mounts iframe only when open, zero autoplay) */
export const VideoStoryModal: React.FC<VideoStoryModalProps> = ({
  story,
  onClose,
  onJumpToFeedPost,
}) => {
  useModalScrollLock(Boolean(story));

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
  const category = story.videoCategory || 'Donor Journey';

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
          <div className="space-y-1.5">
            <h2
              id="video-story-modal-title"
              className="font-jakarta text-lg sm:text-xl font-bold text-[#181624] dark:text-white leading-snug"
            >
              {title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
              <span className="font-semibold text-[#761D32] dark:text-[#F4A5B5]">{donorName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{donorBatch}</span>
              <span aria-hidden="true">·</span>
              <span>{category}</span>
            </div>
          </div>

          {story.content && (
            <p className="text-sm text-[var(--text-primary)]/90 leading-relaxed whitespace-pre-wrap">
              {story.content}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F2DFE6] dark:border-white/10">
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
            {onJumpToFeedPost && story.showInFeed !== false && story.isPublished !== false && (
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

const ExploreAllStoriesModal: React.FC<ExploreAllModalProps> = ({
  open,
  stories,
  onClose,
  onPlayStory,
}) => {
  const [category, setCategory] = useState<string>('All');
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
      if (category !== 'All' && (s.videoCategory || 'Donor Journey') !== category) return false;
      if (!q) return true;
      const hay = `${s.videoTitle ?? ''} ${s.videoDonorName ?? ''} ${s.videoDonorBatch ?? ''} ${s.videoCategory ?? ''} ${s.content}`.toLowerCase();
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
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-[24px] bg-white dark:bg-[#191118] border border-[#F0CED9] dark:border-white/15 shadow-2xl"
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
            {['All', ...VIDEO_STORY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#761D32] text-white'
                    : 'bg-white dark:bg-white/10 text-[#5C4550] dark:text-[#D5C3CD] border border-[#EED2DC] dark:border-white/10 hover:border-[#B92F45]/50'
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
                  setCategory('All');
                  setQuery('');
                }}
                className="text-xs font-semibold text-[#961230] dark:text-[#FF8DA6] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayStory(story);
                  }}
                  className="group text-left rounded-2xl overflow-hidden bg-[#FFF9FB] dark:bg-[#22151E] border border-[#F0D5DF] dark:border-white/10 hover:border-[#B92F45]/55 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video w-full">
                    <VideoThumbnail
                      customThumbnailUrl={story.imageUrl}
                      videoId={story.videoId}
                      title={story.videoTitle || 'Donor Story'}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-[#B92F45]/92 group-hover:bg-[#9E1635] text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-4.5 h-4.5 fill-white ml-0.5" />
                      </span>
                    </span>
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="text-[11px] font-medium text-[#961230] dark:text-[#F8BAC8] truncate">
                      {story.videoCategory || 'Donor Journey'} · {story.videoDonorBatch || story.authorBatch}
                    </p>
                    <h3 className="text-sm font-bold text-[#1A1624] dark:text-white leading-snug line-clamp-2">
                      {story.videoTitle || 'Donor Story'}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {story.videoDonorName || story.authorName}
                    </p>
                  </div>
                </button>
              ))}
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
}

export const SondhaniOriginalsSection: React.FC<SondhaniOriginalsSectionProps> = ({
  stories,
  isAdmin = false,
  onPlayStory,
  onOpenAdminStories,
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
    return (
      publishedStories.find((s) => s.isFeaturedStory) ?? publishedStories[0]
    );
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

          <button
            type="button"
            onClick={() => setExploreOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-white/10 border border-[#EBC7D4] dark:border-white/15 text-xs font-semibold text-[#8A102C] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-white/15 transition-colors whitespace-nowrap min-h-[36px] cursor-pointer"
          >
            <span>Explore All Stories</span>
            <span className="tabular-nums opacity-75">({publishedStories.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Featured Cinematic Card */}
        <button
          type="button"
          onClick={() => onPlayStory(featuredStory)}
          className="group relative block w-full text-left rounded-2xl overflow-hidden border border-[#EBC9D5] dark:border-white/10 bg-[#240B13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A31434] cursor-pointer"
        >
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full">
            <VideoThumbnail
              customThumbnailUrl={featuredStory.imageUrl}
              videoId={featuredStory.videoId}
              title={featuredStory.videoTitle || 'Featured Donor Story'}
              className="w-full h-full"
              imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

            {/* Prominent Center Crimson Play Button */}
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#B92F45]/95 group-hover:bg-[#A31434] text-white flex items-center justify-center shadow-[0_12px_32px_rgba(185,47,69,0.55)] ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-110">
                <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white ml-1" />
              </span>
            </span>

            {/* Bottom Metadata Overlay (clean unboxed text) */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-medium text-rose-100/95">
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Sparkles className="w-3 h-3 text-rose-300" />
                  Featured Original
                </span>
                <span aria-hidden="true">·</span>
                <span>{featuredStory.videoCategory || 'Donor Journey'}</span>
              </div>
              <h3 className="font-jakarta text-base sm:text-xl font-extrabold leading-snug tracking-tight text-white line-clamp-2 max-w-2xl">
                {featuredStory.videoTitle || 'Donor Story'}
              </h3>
              <p className="text-xs text-white/85">
                {featuredStory.videoDonorName || featuredStory.authorName}
                <span aria-hidden="true" className="mx-1.5 opacity-60">
                  ·
                </span>
                <span className="tabular-nums">
                  {featuredStory.videoDonorBatch || featuredStory.authorBatch}
                </span>
              </p>
            </div>
          </div>
        </button>

        {/* Horizontal Story Strip (Additional Published Originals) */}
        {secondaryStories.length > 0 && (
          <div className="flex items-stretch gap-3 overflow-x-auto pb-1 no-scrollbar">
            {secondaryStories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => onPlayStory(story)}
                className="group shrink-0 w-[210px] sm:w-[228px] text-left rounded-xl overflow-hidden bg-white/95 dark:bg-[#23151E] border border-[#EED3DC] dark:border-white/10 hover:border-[#B92F45]/55 transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col"
              >
                <div className="relative aspect-video w-full">
                  <VideoThumbnail
                    customThumbnailUrl={story.imageUrl}
                    videoId={story.videoId}
                    title={story.videoTitle || 'Donor Story'}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#B92F45]/92 text-white flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                    </span>
                  </span>
                </div>
                <div className="p-2.5 space-y-0.5 flex-1">
                  <p className="text-[10.5px] font-medium text-[#961230] dark:text-[#F8BAC8] truncate">
                    {story.videoCategory || 'Donor Journey'} ·{' '}
                    <span className="tabular-nums">{story.videoDonorBatch || story.authorBatch}</span>
                  </p>
                  <h4 className="text-xs font-bold text-[#1A1624] dark:text-white leading-snug line-clamp-2">
                    {story.videoTitle || 'Donor Story'}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {story.videoDonorName || story.authorName}
                  </p>
                </div>
              </button>
            ))}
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
