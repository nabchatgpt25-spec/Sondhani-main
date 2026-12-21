export interface NavHistoryEntry {
  id: string;
  tab: string;
  label: string;
  donorId?: string | null;
  workId?: string | null;
  committee?: 'executive' | 'advisory' | null;
  scrollY: number;
  url: string;
}

export const MAX_HISTORY_ENTRIES = 50;

const TAB_LABELS: Record<string, string> = {
  home: 'Home',
  find_blood: 'Donors',
  'find-blood': 'Donors',
  blood_requests: 'Requests',
  emergency_requests: 'Requests',
  camps: 'Camps',
  leaderboard: 'Leaderboard',
  donor_stories: 'Donor Stories',
  community: 'Community',
  dashboard: 'Dashboard',
  profile: 'Profile',
  admin: 'Admin',
  our_works: 'Our Works',
  leadership: 'Leadership',
  past_leadership: 'Past Leadership',
  founders: 'Founders',
  events_news: 'Events & News',
  about: 'About',
  contact: 'Contact',
  privacy: 'Privacy',
  terms: 'Terms',
  not_found: 'Page',
};

export function getTabDisplayLabel(
  tab: string,
  options?: { donorName?: string | null; customPageTitle?: string | null }
): string {
  if (tab === 'profile' && options?.donorName?.trim()) {
    return options.donorName.trim();
  }
  if (tab.startsWith('page:')) {
    if (options?.customPageTitle?.trim()) return options.customPageTitle.trim();
    const slug = tab.slice(5).replace(/[-_]+/g, ' ').trim();
    if (!slug) return 'Page';
    return slug.replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return TAB_LABELS[tab] || 'Previous';
}

export function buildHistoryEntryKey(
  tab: string,
  donorId?: string | null,
  workId?: string | null,
  committee?: string | null
): string {
  return [tab, donorId || '', workId || '', committee || ''].join('::');
}
