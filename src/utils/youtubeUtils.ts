export const VIDEO_STORY_CATEGORIES = [
  'Senior Donors',
  'Batchmates',
  'Inspiration',
  'Impact Stories',
] as const;

export type VideoStoryCategory = (typeof VIDEO_STORY_CATEGORIES)[number];

export const VIDEO_OVERLAY_ACCENTS = ['red', 'yellow', 'pink', 'white'] as const;
export type VideoOverlayAccent = (typeof VIDEO_OVERLAY_ACCENTS)[number];

const LEGACY_CATEGORY_MAP: Record<string, VideoStoryCategory> = {
  'senior donors': 'Senior Donors',
  'alumni voices': 'Senior Donors',
  'batchmates': 'Batchmates',
  'donor journey': 'Batchmates',
  'inspiration': 'Inspiration',
  'volunteer spotlight': 'Inspiration',
  'behind the scenes': 'Inspiration',
  'impact stories': 'Impact Stories',
  'emergency response': 'Impact Stories',
  'campus awareness': 'Impact Stories',
};

export function normalizeVideoCategory(raw?: string): VideoStoryCategory {
  const key = (raw ?? '').trim().toLowerCase();
  return LEGACY_CATEGORY_MAP[key] ?? 'Senior Donors';
}

export function isValidVideoDuration(raw?: string): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^(?:\d{1,2}:)?[0-5]?\d:[0-5]\d$/.test(trimmed);
}

export function formatCompactCount(value?: number): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1_000_000) {
    const m = num / 1_000_000;
    return `${m >= 10 ? Math.round(m) : Number(m.toFixed(1))}M`;
  }
  if (num >= 1_000) {
    const k = num / 1_000;
    return `${k >= 10 ? Math.round(k) : Number(k.toFixed(1))}K`;
  }
  return String(Math.round(num));
}

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export interface ParsedYouTubeVideo {
  videoId: string;
  canonicalUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  thumbnailFallbackUrl: string;
}

/**
 * Strictly parses a user-provided YouTube URL and returns canonical/embed/thumbnail URLs.
 * Rejects non-YouTube domains, javascript:/data: schemes, raw HTML, and invalid IDs.
 */
export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeVideo | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  let candidateId = '';

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    candidateId = segments[0] ?? '';
  } else {
    const vParam = parsed.searchParams.get('v');
    if (vParam) {
      candidateId = vParam;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = segments.findIndex((seg) =>
        ['embed', 'shorts', 'live', 'v'].includes(seg.toLowerCase())
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        candidateId = segments[markerIdx + 1];
      }
    }
  }

  if (!YOUTUBE_ID_RE.test(candidateId)) {
    return null;
  }

  return {
    videoId: candidateId,
    canonicalUrl: `https://www.youtube.com/watch?v=${candidateId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${candidateId}?rel=0`,
    thumbnailUrl: `https://i.ytimg.com/vi/${candidateId}/hqdefault.jpg`,
    thumbnailFallbackUrl: `https://i.ytimg.com/vi/${candidateId}/mqdefault.jpg`,
  };
}

/** Matches server-side sanitizeCmsImageUrl rules (HTTPS or trusted local paths only; blocks // and http://). */
export function isSafeThumbnailUrl(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.startsWith('//')) return false;
  if (
    trimmed.startsWith('/api/uploads/preview/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getVideoThumbnailUrl(
  customThumbnailUrl?: string,
  videoId?: string
): string | null {
  if (customThumbnailUrl && isSafeThumbnailUrl(customThumbnailUrl)) {
    return customThumbnailUrl.trim();
  }
  if (videoId && YOUTUBE_ID_RE.test(videoId)) {
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }
  return null;
}

export function getSafeYouTubeEmbedUrl(videoId?: string): string | null {
  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}

export function getSafeYouTubeWatchUrl(videoId?: string, rawUrl?: string): string | null {
  if (videoId && YOUTUBE_ID_RE.test(videoId)) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }
  const parsed = rawUrl ? parseYouTubeUrl(rawUrl) : null;
  return parsed ? parsed.canonicalUrl : null;
}

export function isValidYouTubeId(raw?: string | null): boolean {
  return typeof raw === 'string' && YOUTUBE_ID_RE.test(raw.trim());
}

/** Canonical website URL for Facebook OpenGraph previews that redirects visitors back to the Donor Story modal. */
export function buildStoryShareUrl(origin: string, storyId: string): string {
  const base = origin.replace(/\/+$/, '');
  return `${base}/share/story/${encodeURIComponent(storyId.trim())}`;
}

/** Canonical website URL for any user-submitted YouTube video link shared on Facebook. */
export function buildCustomWatchShareUrl(origin: string, videoId: string, title?: string): string {
  const base = origin.replace(/\/+$/, '');
  const params = new URLSearchParams();
  params.set('v', videoId.trim());
  const cleanTitle = (title ?? '').trim().slice(0, 100);
  if (cleanTitle) params.set('t', cleanTitle);
  return `${base}/share/watch?${params.toString()}`;
}

/** Builds Facebook's official Share Dialog URL (use with standard <a target="_blank"> to avoid iframe popup blocks). */
export function buildFacebookSharerUrl(shareUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
}

