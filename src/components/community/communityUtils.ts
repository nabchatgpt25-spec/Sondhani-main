import type {
  CommunityPost,
  CommunityPostType,
  Donor,
  ReactionType,
  ReportReason,
  UserRole,
} from '../../types';
import { isStaffRole } from '../../utils/rolePermissions';

export type MemberCohort = 'student' | 'intern' | 'alumni';

export interface PostTypeMeta {
  id: CommunityPostType;
  label: string;
  shortLabel: string;
  description: string;
  placeholder: string;
  staffOnly?: boolean;
}

export const COMPOSABLE_POST_TYPES: PostTypeMeta[] = [
  {
    id: 'story',
    label: 'Donation Story',
    shortLabel: 'Story',
    description: 'Share a verified blood donation experience or hospital ward moment.',
    placeholder:
      'Share your donation journey at SZMC Hospital, how the experience felt, or thank a fellow donor with @name...',
  },
  {
    id: 'achievement',
    label: 'Achievement & Milestone',
    shortLabel: 'Milestone',
    description: 'Celebrate a verified donation milestone, tier badge, or certificate.',
    placeholder:
      'Reflect on reaching your verified donation milestone and encourage junior batches to join Sondhani...',
  },
  {
    id: 'volunteer',
    label: 'Volunteer Experience',
    shortLabel: 'Volunteer',
    description: 'Highlight blood camp volunteering, donor coordination, or awareness drives.',
    placeholder:
      'Tell members about a recent SZMC camp, awareness booth, or volunteer moment with Sondhani...',
  },
  {
    id: 'discussion',
    label: 'Community Discussion',
    shortLabel: 'Discussion',
    description: 'Ask questions or start constructive conversations on voluntary donation & alumni life.',
    placeholder:
      'Start a thoughtful discussion for SZMC students, interns, and alumni (e.g., first-time donor tips, camp ideas)...',
  },
  {
    id: 'announcement',
    label: 'Official Announcement',
    shortLabel: 'Official',
    description: 'Verified Sondhani SZMC executive updates, camp schedules, and policy notices.',
    placeholder:
      'Share an official Sondhani SZMC Unit announcement for donors, students, interns, and alumni...',
    staffOnly: true,
  },
];

export const ALL_POST_TYPE_LABELS: Record<CommunityPostType, string> = {
  story: 'Donation Story',
  achievement: 'Verified Milestone',
  volunteer: 'Volunteer Experience',
  discussion: 'Community Discussion',
  announcement: 'Official Announcement',
  certificate: 'Verified Certificate',
  video_story: 'Video Story',
  general: 'Community Update',
};

export const REACTION_OPTIONS: Array<{
  id: ReactionType;
  label: string;
  activeColor: string;
}> = [
  { id: 'like', label: 'Appreciate', activeColor: 'text-[#B92F45]' },
  { id: 'salute', label: 'Salute', activeColor: 'text-[#761D32]' },
  { id: 'inspire', label: 'Inspire', activeColor: 'text-amber-600 dark:text-amber-400' },
  { id: 'support', label: 'Support', activeColor: 'text-[#4B7564] dark:text-[#8CA69A]' },
];

export const REPORT_REASON_OPTIONS: Array<{ id: ReportReason; label: string; hint: string }> = [
  {
    id: 'blood_request_misplaced',
    label: 'Urgent blood request posted in Community',
    hint: 'Blood requests belong on the dedicated Blood Requests page for triage.',
  },
  {
    id: 'spam',
    label: 'Spam or off-topic promotion',
    hint: 'Unrelated ads, repetitive links, or commercial spam.',
  },
  {
    id: 'misinformation',
    label: 'Medical or donation misinformation',
    hint: 'Unsafe or inaccurate medical/blood donation advice.',
  },
  {
    id: 'harassment',
    label: 'Harassment or disrespectful conduct',
    hint: 'Abusive language, personal attacks, or intimidation.',
  },
  {
    id: 'privacy',
    label: 'Privacy or personal data exposure',
    hint: 'Sharing private phone numbers, patient identities, or records without consent.',
  },
  {
    id: 'other',
    label: 'Other community guideline concern',
    hint: 'Let Sondhani moderators review this post.',
  },
];

export function classifyMemberCohort(batch?: string, role?: UserRole): MemberCohort {
  const b = (batch ?? '').toLowerCase();
  if (b.includes('intern')) return 'intern';
  if (b.includes('alumni') || b.includes('dr.') || b.includes('officer') || b.includes('faculty')) {
    return 'alumni';
  }
  const zMatch = b.match(/z[\s-]?(\d{1,2})/i);
  if (zMatch) {
    const num = Number(zMatch[1]);
    if (num <= 28) return 'alumni';
    if (num === 29) return 'intern';
    return 'student';
  }
  if (isStaffRole(role)) return 'alumni';
  return 'student';
}

export function getCohortLabel(cohort: MemberCohort): string {
  if (cohort === 'intern') return 'SZMC Intern';
  if (cohort === 'alumni') return 'SZMC Alumni';
  return 'SZMC Student';
}

const BLOOD_REQUEST_PATTERNS = [
  /\b(urgent|emergency|needed|need|required|require)\b.*\b(blood|bag|bags|unit|units|donor|platelet|plasma)\b/i,
  /\b(blood|bag|bags|unit|units)\b.*\b(urgent|emergency|needed|required|today|asap|icu|ccu|ot|ward)\b/i,
  /\b(a|b|ab|o)[+-]\s*(blood|donor)?\s*(needed|required|urgent|emergency)\b/i,
  /(রক্ত\s*(লাগবে|প্রয়োজন|দরকার|খুঁজছি)|ব্লাড\s*(লাগবে|দরকার)|জরুরি\s*রক্ত)/i,
];

export function looksLikeBloodRequest(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 12) return false;
  return BLOOD_REQUEST_PATTERNS.some((re) => re.test(trimmed));
}

export function scorePostForFeed(
  post: CommunityPost,
  viewer: Donor | null,
  followingSet: Set<string>,
  donorById: Map<string, Donor>,
  index: number
): number {
  let score = 0;
  if (post.isPinned) score += 1000;
  if (post.postType === 'announcement') score += 90;
  if (viewer && post.authorId === viewer.id) score += 30;
  if (followingSet.has(post.authorId)) score += 75;

  const author = donorById.get(post.authorId);
  if (viewer && author) {
    if (author.bloodGroup === viewer.bloodGroup) score += 20;
    if (author.batch && viewer.batch && author.batch.toLowerCase() === viewer.batch.toLowerCase()) {
      score += 25;
    }
  }
  if (post.authorVerified || author?.isVerifiedDonor) score += 15;
  if (post.postType === 'video_story') score += post.isFeaturedStory ? 60 : 28;
  if (post.postType === 'achievement' || post.donationNumber) score += 18;
  if (post.postType === 'discussion') score += 12;

  const engagement = (post.likesCount ?? 0) + (post.comments?.length ?? 0) * 2.5;
  score += Math.min(60, engagement * 0.8);
  // Slight recency tie-breaker based on server ordering
  score -= index * 2.5;
  return score;
}

export function getMutualConnections(
  viewerId: string | undefined,
  targetId: string,
  followingMap: Record<string, string[]>,
  donors: Donor[]
): Donor[] {
  if (!viewerId || viewerId === targetId) return [];
  const viewerFollowing = new Set(followingMap[viewerId] ?? []);
  if (viewerFollowing.size === 0) return [];

  const targetFollowing = new Set(followingMap[targetId] ?? []);
  const mutualIds = new Set<string>();

  for (const friendId of viewerFollowing) {
    if (friendId === targetId) continue;
    const friendFollows = followingMap[friendId] ?? [];
    if (friendFollows.includes(targetId) || targetFollowing.has(friendId)) {
      mutualIds.add(friendId);
    }
  }

  return donors.filter((d) => mutualIds.has(d.id));
}

export type ContentToken =
  | { type: 'text'; value: string }
  | { type: 'mention'; label: string; donor: Donor };

export function tokenizeMentions(text: string, donors: Donor[]): ContentToken[] {
  if (!text || !text.includes('@') || donors.length === 0) {
    return [{ type: 'text', value: text }];
  }

  const visibleDonors = donors
    .filter((d) => d.privacyLevel !== 'private' && d.accountStatus !== 'suspended')
    .sort((a, b) => b.fullName.length - a.fullName.length);

  if (visibleDonors.length === 0) {
    return [{ type: 'text', value: text }];
  }

  const patterns: Array<{ token: string; donor: Donor }> = [];
  for (const d of visibleDonors) {
    patterns.push({ token: `@${d.fullName}`, donor: d });
    const compact = `@${d.fullName.replace(/\s+/g, '')}`;
    if (compact.toLowerCase() !== `@${d.fullName.toLowerCase()}`) {
      patterns.push({ token: compact, donor: d });
    }
  }

  const tokens: ContentToken[] = [];
  let cursor = 0;
  const lower = text.toLowerCase();

  while (cursor < text.length) {
    const atIdx = lower.indexOf('@', cursor);
    if (atIdx === -1) {
      tokens.push({ type: 'text', value: text.slice(cursor) });
      break;
    }

    let matched: { token: string; donor: Donor } | null = null;
    for (const p of patterns) {
      if (lower.startsWith(p.token.toLowerCase(), atIdx)) {
        const nextChar = text[atIdx + p.token.length];
        if (!nextChar || /[\s.,!?;:)\]]/.test(nextChar)) {
          matched = p;
          break;
        }
      }
    }

    if (matched) {
      if (atIdx > cursor) {
        tokens.push({ type: 'text', value: text.slice(cursor, atIdx) });
      }
      tokens.push({
        type: 'mention',
        label: text.slice(atIdx, atIdx + matched.token.length),
        donor: matched.donor,
      });
      cursor = atIdx + matched.token.length;
    } else {
      tokens.push({ type: 'text', value: text.slice(cursor, atIdx + 1) });
      cursor = atIdx + 1;
    }
  }

  return tokens;
}

export function extractActiveMentionQuery(text: string): string | null {
  const match = text.match(/(?:^|\s)@([a-zA-Z0-9._\s]{0,24})$/);
  if (!match) return null;
  const q = match[1];
  if (q.includes('\n') || q.split(' ').length > 2) return null;
  return q.trim().toLowerCase();
}

export function insertMentionIntoText(text: string, donorName: string): string {
  return text.replace(/(^|\s)@([a-zA-Z0-9._\s]{0,24})$/, `$1@${donorName} `);
}
