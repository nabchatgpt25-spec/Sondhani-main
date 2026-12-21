export const VIDEO_STORY_CATEGORIES = [
  'Donor Journey',
  'Emergency Response',
  'Alumni Voices',
  'Campus Awareness',
  'Volunteer Spotlight',
  'Behind the Scenes',
] as const;

export type VideoStoryCategory = (typeof VIDEO_STORY_CATEGORIES)[number];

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
    embedUrl: `https://www.youtube-nocookie.com/embed/${candidateId}?rel=0&modestbranding=1`,
    thumbnailUrl: `https://i.ytimg.com/vi/${candidateId}/hqdefault.jpg`,
    thumbnailFallbackUrl: `https://i.ytimg.com/vi/${candidateId}/mqdefault.jpg`,
  };
}

export function getVideoThumbnailUrl(
  customThumbnailUrl?: string,
  videoId?: string
): string | null {
  if (customThumbnailUrl && /^https?:\/\//i.test(customThumbnailUrl)) {
    return customThumbnailUrl;
  }
  if (customThumbnailUrl && customThumbnailUrl.startsWith('/')) {
    return customThumbnailUrl;
  }
  if (videoId && YOUTUBE_ID_RE.test(videoId)) {
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }
  return null;
}

export function getSafeYouTubeEmbedUrl(videoId?: string): string | null {
  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

export function getSafeYouTubeWatchUrl(videoId?: string, rawUrl?: string): string | null {
  if (videoId && YOUTUBE_ID_RE.test(videoId)) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }
  const parsed = rawUrl ? parseYouTubeUrl(rawUrl) : null;
  return parsed ? parsed.canonicalUrl : null;
}
