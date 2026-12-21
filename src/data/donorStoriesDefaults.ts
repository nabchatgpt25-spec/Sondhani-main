import heroBackdropImg from '../assets/images/donor_stories_hero_bg_1797888446974.jpg';
import featuredTanimImg from '../assets/images/featured_donor_tanim_1797888448256.jpg';
import thumbSaifurImg from '../assets/images/story_thumb_saifur_1797888448834.jpg';
import thumbFarhanaImg from '../assets/images/story_thumb_farhana_1797888448153.jpg';
import thumbMuntasirImg from '../assets/images/story_thumb_muntasir_1797888448352.jpg';
import thumbGroupImg from '../assets/images/story_thumb_group_1797888448676.jpg';
import thumbAsifFallbackImg from '../assets/images/donor_stories_hero_bg_1797888446974.jpg';
import type { CommunityPost, Donor } from '../types';
import { isSafeThumbnailUrl } from '../utils/youtubeUtils';

export const DONOR_STORIES_HERO_BG = heroBackdropImg;
export const FEATURED_DONOR_DEFAULT_PORTRAIT = featuredTanimImg;

/** Client-only Vite-bundled artwork map for starter demo video stories (never imported in server.ts). */
const STARTER_THUMBNAILS: Record<string, { src: string; objectPosition?: string; mirrorX?: boolean }> = {
  'vstory-demo-1': { src: thumbSaifurImg, objectPosition: 'center top' },
  'vstory-demo-2': { src: thumbFarhanaImg, objectPosition: 'center top' },
  'vstory-demo-3': { src: thumbMuntasirImg, objectPosition: 'center top' },
  'vstory-demo-4': { src: thumbGroupImg, objectPosition: 'center center' },
  'vstory-demo-5': { src: thumbAsifFallbackImg, objectPosition: '58% 22%', mirrorX: true },
};

const STARTER_FEATURED_PORTRAITS: Record<string, string> = {
  'vstory-demo-1': featuredTanimImg,
};

export function resolveStoryThumbnailMeta(story: CommunityPost): {
  src?: string;
  objectPosition: string;
  mirrorX: boolean;
} {
  if (story.imageUrl && isSafeThumbnailUrl(story.imageUrl)) {
    return { src: story.imageUrl.trim(), objectPosition: 'center center', mirrorX: false };
  }
  const starter = STARTER_THUMBNAILS[story.id];
  if (starter) {
    return {
      src: starter.src,
      objectPosition: starter.objectPosition || 'center center',
      mirrorX: Boolean(starter.mirrorX),
    };
  }
  return { src: undefined, objectPosition: 'center center', mirrorX: false };
}

export interface ResolvedFeaturedDonor {
  name: string;
  batch: string;
  portraitUrl?: string;
  donationLabel: string;
  quote: string;
  attribution: string;
  ctaLabel: string;
  linkedDonor?: Donor;
}

export function resolveFeaturedDonorCard(
  story: CommunityPost,
  donors: Donor[]
): ResolvedFeaturedDonor {
  const linkedDonor = story.featuredDonorId
    ? donors.find((d) => d.id === story.featuredDonorId)
    : undefined;

  const isStarterDefault = story.id === 'vstory-demo-1';

  const name = isStarterDefault && !linkedDonor
    ? 'Dr. Tanim Ahmed'
    : linkedDonor?.fullName || story.videoDonorName || story.authorName;

  const batch = isStarterDefault && !linkedDonor
    ? 'MBBS Batch 60'
    : linkedDonor?.batch || story.videoDonorBatch || story.authorBatch;

  const overridePortrait =
    story.featuredPortraitUrl && isSafeThumbnailUrl(story.featuredPortraitUrl)
      ? story.featuredPortraitUrl.trim()
      : undefined;

  const portraitUrl =
    overridePortrait ||
    STARTER_FEATURED_PORTRAITS[story.id] ||
    linkedDonor?.avatarUrl ||
    resolveStoryThumbnailMeta(story).src;

  const donationLabel =
    story.featuredDonationLabel?.trim() ||
    (linkedDonor
      ? `${linkedDonor.donationCount}${linkedDonor.donationCount >= 1 ? '+' : ''}`
      : isStarterDefault
      ? '12+'
      : '5+');

  const quote =
    story.featuredQuote?.trim() ||
    'রক্তদান শুধু দান নয়, এটা মানবতার দায়িত্ব।';

  const ctaLabel = story.featuredCtaLabel?.trim() || 'Watch His Story';

  return {
    name,
    batch,
    portraitUrl,
    donationLabel,
    quote,
    attribution: `— ${name}`,
    ctaLabel,
    linkedDonor,
  };
}
