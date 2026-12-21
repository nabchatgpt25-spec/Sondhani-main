import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronRight,
  ChevronUp,
  Download,
  FileText,
  LayoutGrid,
  Megaphone,
  Printer,
  Settings,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { HomepageCopyContent, Notice, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import szmcBuildingClean from '../../assets/images/footer_szmc_building_clean.png';

interface NoticeBoardSectionProps {
  notices: Notice[];
  siteSettings?: SiteSettings;
  homepageContent?: HomepageCopyContent;
  onNotify?: (msg: string) => void;
}

type NoticeCategoryTab = 'all' | 'important' | 'urgent' | 'circulars' | 'events';

function formatNoticeDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 10) || '—';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function classifyNotice(notice: Notice): Exclude<NoticeCategoryTab, 'all'> {
  const hay = `${notice.title} ${notice.message}`.toLowerCase();
  if (notice.severity === 'critical' || /mega|important|award|priority/.test(hay)) {
    return 'important';
  }
  if (notice.severity === 'urgent' || /urgent|emergency|maintenance|immediate/.test(hay)) {
    return 'urgent';
  }
  if (/camp|meeting|agm|event|campaign|seminar|workshop|drive/.test(hay)) {
    return 'events';
  }
  return 'circulars';
}

function splitHeadline(title: string): { primary: string; accent: string } {
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) return { primary: words[0] ?? title, accent: words[1] ?? '' };
  if (words.length <= 4) {
    return { primary: words.slice(0, -1).join(' '), accent: words[words.length - 1] };
  }
  return {
    primary: words.slice(0, -2).join(' '),
    accent: words.slice(-2).join(' '),
  };
}

function getRowVisual(notice: Notice, index: number) {
  const hay = `${notice.title} ${notice.message}`.toLowerCase();
  if (/award|volunteer|honor|recognition/.test(hay)) {
    return {
      Icon: Trophy,
      wrapClass: 'bg-[#E1F7EC] dark:bg-emerald-950/60',
      innerClass: 'text-[#0A8A54] dark:text-emerald-300',
      filled: false,
    };
  }
  if (/maintenance|system|website|upgrade|settings/.test(hay)) {
    return {
      Icon: Settings,
      wrapClass: 'bg-[#E1F7EC] dark:bg-emerald-950/60',
      innerClass: 'text-[#0A8A54] dark:text-emerald-300',
      filled: false,
    };
  }
  if (/meeting|agm|schedule|calendar|event/.test(hay)) {
    return {
      Icon: Calendar,
      wrapClass: 'bg-[#FDE5ED] dark:bg-[#5E1A2D]/55',
      innerClass: 'text-[#C81736] dark:text-[#F89EB4]',
      filled: false,
    };
  }
  if (/campaign|winter|drive|announcement|warmth/.test(hay)) {
    return {
      Icon: Megaphone,
      wrapClass: 'bg-[#FDE5ED] dark:bg-[#5E1A2D]/55',
      innerClass: 'text-[#C81736] dark:text-[#F89EB4]',
      filled: false,
    };
  }
  if (index === 0 || /guideline|circular|policy|update|rule/.test(hay)) {
    return {
      Icon: FileText,
      wrapClass: 'bg-[#FBDCE5] dark:bg-[#5E1A2D]/60',
      innerClass:
        'w-8 h-8 rounded-full bg-gradient-to-br from-[#8E0E2A] to-[#C81A3B] text-white flex items-center justify-center shadow-sm',
      filled: true,
    };
  }
  return {
    Icon: FileText,
    wrapClass: 'bg-[#FDE5ED] dark:bg-[#5E1A2D]/55',
    innerClass: 'text-[#C81736] dark:text-[#F89EB4]',
    filled: false,
  };
}

function buildOfficialCircularHtml(notice: Notice, siteSettings: SiteSettings): string {
  const formattedDate = formatNoticeDate(notice.createdAt);
  const severityLabel =
    notice.severity === 'critical'
      ? 'CRITICAL OFFICIAL CIRCULAR'
      : notice.severity === 'urgent'
      ? 'URGENT UNIT NOTICE'
      : 'OFFICIAL UNIT CIRCULAR';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(notice.title)} — ${escapeHtml(siteSettings.brandName)}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; margin: 0; padding: 36px; background: #faf8f5; color: #1a2024; }
    .sheet { max-width: 780px; margin: 0 auto; background: #ffffff; border: 1px solid #dfd9cf; padding: 44px 48px; }
    .topbar { border-bottom: 3px solid #c81e2b; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
    .brand { font-size: 24px; font-weight: 700; color: #761d32; margin: 0; }
    .sub { font-family: Arial, sans-serif; font-size: 12px; color: #5b6563; margin-top: 4px; }
    .meta { font-family: monospace; font-size: 12px; color: #5b6563; text-align: right; }
    .kicker { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.1em; font-weight: 700; color: #c81e2b; margin-bottom: 10px; }
    h1 { font-size: 22px; line-height: 1.35; margin: 0 0 18px; color: #141a1d; }
    .body { font-family: Arial, sans-serif; font-size: 15px; line-height: 1.8; color: #2b3534; white-space: pre-wrap; margin-bottom: 32px; }
    .footer { border-top: 1px solid #e6e0d6; padding-top: 18px; font-family: Arial, sans-serif; font-size: 12px; color: #5b6563; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    @media print { body { background: #ffffff; padding: 0; } .sheet { border: none; padding: 24px; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="topbar">
      <div>
        <p class="brand">${escapeHtml(siteSettings.brandName)}</p>
        <p class="sub">${escapeHtml(siteSettings.brandSubtext)} · ${escapeHtml(siteSettings.helplineAddress)}</p>
      </div>
      <div class="meta">
        <div>Ref: ${escapeHtml(notice.id.toUpperCase())}</div>
        <div>Date: ${escapeHtml(formattedDate)}</div>
      </div>
    </div>
    <div class="kicker">${severityLabel}</div>
    <h1>${escapeHtml(notice.title)}</h1>
    <div class="body">${escapeHtml(notice.message)}</div>
    <div class="footer">
      <div>Issued by: <strong>${escapeHtml(notice.createdBy)}</strong> (${escapeHtml(notice.createdByRole.replace('_', ' '))})</div>
      <div>24/7 Helpline: ${escapeHtml(siteSettings.helplinePhone)} · ${escapeHtml(siteSettings.helplineEmail)}</div>
    </div>
  </div>
</body>
</html>`;
}

/** Soft translucent glossy rose droplet floating in section corners */
const SoftBloodDrop: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 84"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`nb-drop-${uid}`} cx="36%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#FFE4EC" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#F19BB2" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#D84A71" stopOpacity="0.72" />
        </radialGradient>
      </defs>
      <path
        d="M32 6C26 22 8 40 8 58C8 71.2 18.8 80 32 80C45.2 80 56 71.2 56 58C56 40 38 22 32 6Z"
        fill={`url(#nb-drop-${uid})`}
      />
      <path
        d="M22 36C16 46 15 54 17 61C18 64 21 63 22 60C23 54 24 46 27 39C28 36 25 33 22 36Z"
        fill="#FFFFFF"
        fillOpacity="0.72"
      />
    </svg>
  );
};

export const NoticeBoardSection: React.FC<NoticeBoardSectionProps> = ({
  notices,
  siteSettings = DEFAULT_SITE_SETTINGS,
  homepageContent,
  onNotify,
}) => {
  const [activeCategory, setActiveCategory] = useState<NoticeCategoryTab>('all');
  const [showAll, setShowAll] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<Notice | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useModalScrollLock(Boolean(previewNotice));

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  useEffect(() => {
    if (!previewNotice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewNotice(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewNotice]);

  const activeNotices = useMemo(() => {
    const now = Date.now();
    return notices
      .filter((n) => {
        if (!n.isActive) return false;
        if (n.expiresAt) {
          const exp = new Date(n.expiresAt).getTime();
          if (!Number.isNaN(exp) && exp < now) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notices]);

  const counts = useMemo(() => {
    const summary = {
      all: activeNotices.length,
      important: 0,
      urgent: 0,
      circulars: 0,
      events: 0,
    };
    for (const notice of activeNotices) {
      summary[classifyNotice(notice)] += 1;
    }
    return summary;
  }, [activeNotices]);

  const filteredNotices = useMemo(() => {
    if (activeCategory === 'all') return activeNotices;
    return activeNotices.filter((n) => classifyNotice(n) === activeCategory);
  }, [activeCategory, activeNotices]);

  const featuredNotice = filteredNotices[0] ?? null;
  const stackedNotices = filteredNotices.slice(1, 6);
  const extraNotices = showAll ? filteredNotices.slice(6) : [];

  const handleDownloadCircular = (notice: Notice) => {
    try {
      const html = buildOfficialCircularHtml(notice, siteSettings);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeSlug = notice.id.replace(/[^a-zA-Z0-9-_]/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sondhani-SZMC-Notice-${safeSlug || 'circular'}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      onNotify?.(`Official circular "${notice.title}" downloaded.`);
    } catch {
      setPreviewNotice(notice);
      onNotify?.('Opened official circular preview.');
    }
  };

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationsEnabled(true);
      onNotify?.('Notice alerts preference saved for this browser.');
      return;
    }
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
      onNotify?.('Instant notice notifications are already enabled.');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        setNotificationsEnabled(true);
        onNotify?.('Instant notifications enabled for blood requests and official notices.');
      } else {
        onNotify?.('Notifications blocked in browser settings. You can enable them anytime.');
      }
    } catch {
      onNotify?.('Could not request browser notifications in this preview window.');
    }
  };

  const filterTabs: {
    id: NoticeCategoryTab;
    label: string;
    count: number;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All Notices', count: counts.all, Icon: LayoutGrid },
    { id: 'important', label: 'Important', count: counts.important, Icon: Star },
    { id: 'urgent', label: 'Urgent', count: counts.urgent, Icon: Bell },
    { id: 'circulars', label: 'Circulars', count: counts.circulars, Icon: FileText },
    { id: 'events', label: 'Events', count: counts.events, Icon: Calendar },
  ];

  const featuredParts = featuredNotice
    ? splitHeadline(featuredNotice.title)
    : { primary: '', accent: '' };
  const featuredCategory = featuredNotice ? classifyNotice(featuredNotice) : 'important';
  const featuredBadgeLabel =
    featuredCategory === 'important'
      ? 'Important'
      : featuredCategory === 'urgent'
      ? 'Urgent'
      : featuredCategory === 'events'
      ? 'Event'
      : 'Circular';

  return (
    <section
      id="notice-board"
      aria-labelledby="notice-board-heading"
      className="relative overflow-hidden border-t border-[#F4DEE4] dark:border-white/10 bg-[linear-gradient(180deg,#FFFDFE_0%,#FFF7FA_42%,#FDEEF3_78%,#FCE4EC_100%)] dark:bg-[linear-gradient(180deg,#120D12_0%,#181018_45%,#20111B_80%,#2A121E_100%)] pt-12 pb-16 sm:pt-14 sm:pb-20 scroll-mt-6"
    >
      {/* Top-Left & Top-Right Translucent Blush Ribbon Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 340"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 w-full h-[250px] sm:h-[310px] z-0"
      >
        <path
          d="M0 0H390C310 70 210 92 108 164C54 202 22 232 0 250V0Z"
          fill="#F9C9D7"
          fillOpacity="0.48"
          className="dark:fill-[#5E1A2D]/35"
        />
        <path
          d="M0 0H240C180 54 106 86 0 172V0Z"
          fill="#F5A8BF"
          fillOpacity="0.42"
          className="dark:fill-[#7A2038]/30"
        />
        <path
          d="M1120 0H1440V270C1345 215 1265 130 1120 0Z"
          fill="#F7C2D2"
          fillOpacity="0.42"
          className="dark:fill-[#5E1A2D]/30"
        />
        <path
          d="M1040 165C1195 140 1310 70 1440 0V200C1300 225 1170 230 1040 165Z"
          fill="#F4A5BE"
          fillOpacity="0.28"
          className="dark:fill-[#7F223A]/20"
        />
      </svg>

      {/* Top-Right SZMC Campus Building Silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute top-14 right-0 w-[34%] lg:w-[29%] max-w-[440px] z-[1]"
      >
        <img
          src={szmcBuildingClean}
          alt=""
          className="w-full h-auto object-contain object-right-top opacity-70 mix-blend-multiply dark:opacity-18 dark:mix-blend-screen [mask-image:linear-gradient(to_left,black_52%,transparent_100%)]"
        />
      </div>

      {/* Bottom-Left SZMC Campus Building Silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 left-0 w-[56%] sm:w-[40%] lg:w-[32%] max-w-[480px] z-[1]"
      >
        <img
          src={szmcBuildingClean}
          alt=""
          className="w-full h-auto object-contain object-bottom -scale-x-100 opacity-70 mix-blend-multiply dark:opacity-20 dark:mix-blend-screen [mask-image:linear-gradient(to_right,black_55%,transparent_100%)]"
        />
      </div>

      {/* Bottom Sweeping Layered Pink Foreground Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[90px] sm:h-[120px] z-[2]"
      >
        <path
          d="M0 112C220 50 470 128 730 88C980 50 1210 18 1440 78V160H0V112Z"
          fill="#F9CBD9"
          fillOpacity="0.54"
          className="dark:fill-[#4D1726]/45"
        />
        <path
          d="M0 132C260 72 520 134 800 94C1060 56 1270 68 1440 108V160H0V132Z"
          fill="#F398B4"
          fillOpacity="0.5"
          className="dark:fill-[#6B1D33]/48"
        />
      </svg>

      {/* Subtle Floating Soft Rose Blood Drops */}
      <SoftBloodDrop className="hidden sm:block absolute top-14 right-[16%] w-12 lg:w-14 opacity-55 -rotate-[10deg] z-[1]" />
      <SoftBloodDrop className="hidden sm:block absolute top-[210px] left-[3%] w-8 lg:w-9 opacity-80 rotate-[8deg] z-[1]" />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header Stack */}
        <div className="text-center max-w-2xl mx-auto">
          {/* Eyebrow Pill: Official Notice */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FDE2EA] dark:bg-[#4A1727]/85 border border-[#F2BDCD] dark:border-[#9E3552]/60 px-4 py-1.5 shadow-[0_6px_18px_-10px_rgba(164,20,46,0.28)]">
            <Megaphone className="w-4 h-4 text-[#B81330] dark:text-[#F89EB4] fill-[#B81330]/15" />
            <span className="font-jakarta text-[13px] font-bold text-[#9B122B] dark:text-[#F8BAC8]">
              {homepageContent?.noticeEyebrow === 'Official Circulars & Announcements' ||
              !homepageContent?.noticeEyebrow
                ? 'Official Notice'
                : homepageContent.noticeEyebrow}
            </span>
          </div>

          {/* Bold Two-Tone Headline */}
          <h2
            id="notice-board-heading"
            className="mt-3.5 font-jakarta text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#11172B] dark:text-white"
          >
            Notice{' '}
            <span className="bg-gradient-to-r from-[#780A23] via-[#A91635] to-[#7D0C26] dark:from-[#FF8FA6] dark:via-[#F46885] dark:to-[#E24869] bg-clip-text text-transparent">
              Board
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mt-2.5 text-[13.5px] sm:text-[15.5px] font-medium text-[#2E2B33] dark:text-[#D5C9D0]">
            Stay updated with the latest circulars, announcements and important notices from Sondhani.
          </p>

          {/* Delicate Crimson Hairline Divider with Center Blood Drop */}
          <div
            aria-hidden="true"
            className="mt-3 flex items-center justify-center gap-2.5 max-w-[300px] mx-auto"
          >
            <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#BC3957]/75" />
            <svg viewBox="0 0 16 20" className="w-3.5 h-4.5 fill-[#A4142E] dark:fill-[#F4728A]">
              <path d="M8 1C6.7 5 2 9.4 2 13.4C2 16.7 4.7 19.2 8 19.2C11.3 19.2 14 16.7 14 13.4C14 9.4 9.3 5 8 1Z" />
            </svg>
            <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#BC3957]/75" />
          </div>
        </div>

        {/* 5-Tab Segmented Category Filter Pill Bar */}
        <div className="mt-5 sm:mt-6 flex justify-center">
          <div
            role="tablist"
            aria-label="Notice categories"
            className="inline-flex flex-wrap lg:flex-nowrap justify-center items-center p-1.5 rounded-[26px] lg:rounded-full bg-white/95 dark:bg-[#1E141C]/95 border border-[#F0D8E0] dark:border-white/12 shadow-[0_14px_30px_-16px_rgba(128,16,42,0.22)]"
          >
            {filterTabs.map((tab, idx) => {
              const Icon = tab.Icon;
              const isActive = activeCategory === tab.id;
              return (
                <React.Fragment key={tab.id}>
                  {idx > 0 && !isActive && activeCategory !== filterTabs[idx - 1].id && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block h-5 w-px bg-[#ECD5DD] dark:bg-white/10"
                    />
                  )}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(tab.id);
                      setShowAll(false);
                    }}
                    className={`relative z-10 min-h-[42px] px-4 sm:px-5 rounded-full inline-flex items-center gap-2 text-[12.5px] sm:text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
                      isActive
                        ? 'text-white'
                        : 'text-[#242029] dark:text-[#DECED5] hover:text-[#8E142B] dark:hover:text-[#F4A5B5]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="notice-active-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#6A0920] via-[#981533] to-[#AD1D3E] shadow-[0_8px_18px_-6px_rgba(122,15,40,0.62)]"
                      />
                    )}
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                    <span
                      className={`text-[12px] tabular-nums ${
                        isActive ? 'text-white/90' : 'text-[#5A535E] dark:text-[#AEA1AA]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Content Split: Left Featured Card + Right 5 Stacked Notice Cards */}
        <AnimatePresence mode="wait">
          {filteredNotices.length > 0 ? (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0.35, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-7 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
            >
              {/* LEFT COLUMN: Featured Notice Hero Card */}
              {featuredNotice && (
                <div className="lg:col-span-6">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setPreviewNotice(featuredNotice)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPreviewNotice(featuredNotice);
                      }
                    }}
                    className="group relative h-full min-h-[340px] sm:min-h-[388px] rounded-[24px] overflow-hidden bg-[linear-gradient(135deg,#FFFFFF_0%,#FFF7FA_65%,#FDE4ED_100%)] dark:bg-[linear-gradient(135deg,#21151E_0%,#2A1522_65%,#371626_100%)] border border-[#F2D5DF] dark:border-white/12 shadow-[0_20px_44px_-22px_rgba(128,18,44,0.28)] grid grid-cols-1 sm:grid-cols-12 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-20px_rgba(140,18,48,0.36)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937]"
                  >
                    {/* Left Photo Half */}
                    <div className="sm:col-span-6 relative min-h-[240px] sm:min-h-full overflow-hidden bg-[#FCE3EC]">
                      <img
                        src="/assets/notice/featured_blood_drop.png"
                        alt={featuredNotice.title}
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      {/* Live Category Pill covering top-left corner cleanly */}
                      <span className="absolute top-[18px] left-[16px] min-w-[130px] justify-center z-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B80F30] to-[#DE1D3E] px-4 py-1.5 text-[12.5px] font-bold text-white shadow-[0_8px_18px_-6px_rgba(160,15,40,0.6)]">
                        <Star className="w-3.5 h-3.5 fill-white/15" />
                        <span>{featuredBadgeLabel}</span>
                      </span>
                    </div>

                    {/* Right Copy Half */}
                    <div className="sm:col-span-6 relative flex flex-col justify-center p-6 sm:p-7 overflow-hidden">
                      {/* Soft bottom-right sweeping pink wave decoration inside featured card */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 320 140"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[110px] z-0"
                      >
                        <path
                          d="M0 140C90 95 190 120 320 40V140H0Z"
                          fill="#F9B6CB"
                          fillOpacity="0.45"
                          className="dark:fill-[#6E1A32]/40"
                        />
                        <path
                          d="M90 140C170 110 245 80 320 70V140H90Z"
                          fill="#F17E9F"
                          fillOpacity="0.45"
                          className="dark:fill-[#912142]/45"
                        />
                      </svg>

                      <div className="relative z-10 space-y-3.5">
                        <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#2E252D] dark:text-[#DECED5] tabular-nums">
                          <Calendar className="w-4 h-4 text-[#A81432] dark:text-[#F4728A]" />
                          <span>{formatNoticeDate(featuredNotice.createdAt)}</span>
                        </div>

                        <h3 className="font-jakarta text-[24px] sm:text-[26px] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#11162B] dark:text-white">
                          {featuredParts.primary}
                          {featuredParts.accent && (
                            <>
                              {' '}
                              <span className="text-[#9E1230] dark:text-[#FF8DA8] block sm:inline">
                                {featuredParts.accent}
                              </span>
                            </>
                          )}
                        </h3>

                        <p className="text-[13.5px] leading-[1.58] text-[#352E37] dark:text-[#CFC2C9] line-clamp-3">
                          {featuredNotice.message}
                        </p>

                        <div className="pt-1.5">
                          <span className="btn-tactile inline-flex items-center gap-2 min-h-[42px] px-6 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] group-hover:from-[#62081D] group-hover:to-[#951734] text-white text-[13.5px] font-bold shadow-[0_12px_24px_-10px_rgba(128,16,42,0.58)] transition-all">
                            <span>Read Details</span>
                            <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* RIGHT COLUMN: 5 Stacked Notice List Cards */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-2.5 sm:gap-3">
                {stackedNotices.length > 0 ? (
                  stackedNotices.map((notice, idx) => {
                    const visual = getRowVisual(notice, idx);
                    const RowIcon = visual.Icon;
                    return (
                      <button
                        key={notice.id}
                        type="button"
                        onClick={() => setPreviewNotice(notice)}
                        className="group w-full flex-1 flex items-center justify-between gap-3 sm:gap-4 rounded-[18px] bg-white/95 dark:bg-[#1E141C]/95 border border-[#F2DAE2] dark:border-white/10 hover:border-[#E19EB2] dark:hover:border-[#9E3552]/60 px-3.5 sm:px-4 py-3 text-left shadow-[0_10px_24px_-16px_rgba(128,18,44,0.2)] hover:shadow-[0_14px_28px_-14px_rgba(128,18,44,0.28)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937]"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <span
                            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${visual.wrapClass}`}
                          >
                            {visual.filled ? (
                              <span className={visual.innerClass}>
                                <RowIcon className="w-4 h-4" />
                              </span>
                            ) : (
                              <RowIcon className={`w-5 h-5 ${visual.innerClass}`} />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-jakarta text-[14px] sm:text-[15px] font-bold text-[#151A2B] dark:text-white group-hover:text-[#981430] dark:group-hover:text-[#F89EB4] truncate transition-colors">
                              {notice.title}
                            </p>
                            <p className="text-[12px] sm:text-[12.5px] text-[#534B54] dark:text-[#BBAAB2] truncate mt-0.5">
                              {notice.message}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                          <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#3C353F] dark:text-[#CFC2C9] tabular-nums whitespace-nowrap">
                            <Calendar className="w-3.5 h-3.5 text-[#5D5460] dark:text-[#AEA1AA]" />
                            <span>{formatNoticeDate(notice.createdAt)}</span>
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#9E1432] dark:text-[#F4728A] transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[#E6B8C7] dark:border-white/15 bg-white/75 dark:bg-[#1E141C]/70 p-8 text-center">
                    <FileText className="w-7 h-7 text-[#B83B5E]/70 mb-2" />
                    <p className="text-sm font-semibold text-[#3C2F37] dark:text-[#DECED5]">
                      All notices in this category are featured on the left.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`${activeCategory}-empty`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 rounded-[22px] border border-dashed border-[#E6B8C7] dark:border-white/15 bg-white/85 dark:bg-[#1E141C]/85 px-6 py-12 text-center"
            >
              <p className="text-sm font-semibold text-[#3A2E35] dark:text-[#DECED5]">
                No active notices in this category right now.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expanded Extra Notices Grid (shown when View All Notices is toggled open) */}
        {showAll && extraNotices.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {extraNotices.map((notice, idx) => {
              const visual = getRowVisual(notice, idx);
              const RowIcon = visual.Icon;
              return (
                <button
                  key={notice.id}
                  type="button"
                  onClick={() => setPreviewNotice(notice)}
                  className="group w-full flex items-center justify-between gap-3 rounded-[18px] bg-white/95 dark:bg-[#1E141C]/95 border border-[#F2DAE2] dark:border-white/10 hover:border-[#E19EB2] px-4 py-3 text-left shadow-sm transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${visual.wrapClass}`}
                    >
                      <RowIcon className={`w-4 h-4 ${visual.filled ? '' : visual.innerClass}`} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-jakarta text-sm font-bold text-[#151A2B] dark:text-white truncate">
                        {notice.title}
                      </p>
                      <p className="text-[11.5px] text-[#534B54] dark:text-[#BBAAB2] tabular-nums">
                        {formatNoticeDate(notice.createdAt)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[#9E1432] dark:text-[#F4728A]" />
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom Utility Bar: Never Miss an Update! | View All Notices → */}
        <div className="mt-5 sm:mt-6 flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          {/* Left Notification Subscription Bar */}
          <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-[20px] bg-white/88 dark:bg-[#1E141C]/90 border border-[#F2DAE2] dark:border-white/12 px-4 sm:px-6 py-3.5 shadow-[0_14px_30px_-18px_rgba(128,18,44,0.22)] backdrop-blur-sm">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 shrink-0 rounded-full bg-[#FCE5EC] dark:bg-[#5E1A2D]/60 flex items-center justify-center">
                <svg
                  viewBox="0 0 32 38"
                  className="w-7 h-8 fill-[#C81834] dark:fill-[#F4728A]"
                  aria-hidden="true"
                >
                  <path d="M16 2C13 9 4 17 4 25.5C4 32 9.4 36.5 16 36.5C22.6 36.5 28 32 28 25.5C28 17 19 9 16 2Z" />
                </svg>
                <Bell className="absolute w-3.5 h-3.5 text-white mt-2" />
              </div>
              <div>
                <p className="font-jakarta text-[15px] font-bold text-[#14192B] dark:text-white leading-tight">
                  Never Miss an Update!
                </p>
                <p className="text-[12.5px] text-[#4C4650] dark:text-[#C5B6BE] mt-0.5">
                  Enable notifications to get instant updates about blood requests and events.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleEnableNotifications()}
              className="btn-tactile shrink-0 min-h-[42px] px-5 sm:px-6 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] hover:from-[#62081D] hover:to-[#951734] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_10px_22px_-8px_rgba(128,16,42,0.58)] whitespace-nowrap transition-all"
            >
              <Bell className="w-4 h-4 fill-white/20 shrink-0" />
              <span>{notificationsEnabled ? 'Notifications Enabled' : 'Enable Notifications'}</span>
            </button>
          </div>

          <span
            aria-hidden="true"
            className="hidden lg:block h-10 w-px bg-[#E398AD]/70 dark:bg-white/15"
          />

          {/* Right Outlined Pill Button: View All Notices → */}
          <button
            type="button"
            onClick={() => {
              if (filteredNotices.length > 6) {
                setShowAll((prev) => !prev);
              } else if (featuredNotice) {
                setActiveCategory('all');
                setPreviewNotice(featuredNotice);
              }
            }}
            className="btn-tactile shrink-0 min-h-[48px] px-7 rounded-full border-[1.5px] border-[#DF3B5B] dark:border-[#F4728A] bg-white/90 dark:bg-[#23151E]/90 hover:bg-[#FCE8EE] dark:hover:bg-[#3A1B2A] text-[#C41432] dark:text-[#FF98B0] text-[13.5px] font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-[0_8px_20px_-12px_rgba(196,20,50,0.3)] transition-colors"
          >
            <span>
              {showAll && filteredNotices.length > 6
                ? 'Show Recent Notices'
                : 'View All Notices'}
            </span>
            {showAll && filteredNotices.length > 6 ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ArrowRight className="w-4 h-4 shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* Official Circular Preview Card Modal (preserves full existing View / Print / Download features) */}
      {previewNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-circular-title"
          onClick={() => setPreviewNotice(null)}
        >
          <div
            id="printable-notice-circular"
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-[#FFFFFF] dark:bg-[#171117] border border-[#F0D5DE] dark:border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewNotice(null)}
              aria-label="Close notice circular"
              className="no-print absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#261923]/90 border border-[#EBCFD9] dark:border-white/15 text-[#7A0E26] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-[#3A2130] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Institutional Circular Letterhead */}
              <div className="pb-4 border-b-2 border-[#C81834] flex flex-col sm:flex-row sm:items-end justify-between gap-2 pr-8">
                <div>
                  <p className="font-editorial text-xl font-bold text-[#761D32] dark:text-[#F4A5B5]">
                    {siteSettings.brandName}
                  </p>
                  <p className="text-xs text-[#616C6A] dark:text-[#96A2B4]">
                    {siteSettings.brandSubtext} · {siteSettings.helplineAddress}
                  </p>
                </div>
                <div className="text-xs font-mono text-[#5B6664] dark:text-[#9AA6B8] tabular-nums sm:text-right">
                  <div>Ref: {previewNotice.id.toUpperCase()}</div>
                  <div>Date: {formatNoticeDate(previewNotice.createdAt)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE5EC] dark:bg-[#5E1A2D]/60 px-3 py-1 text-xs font-bold text-[#9E1230] dark:text-[#F8BAC8]">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {previewNotice.severity === 'critical'
                      ? 'Critical Official Circular'
                      : previewNotice.severity === 'urgent'
                      ? 'Urgent Unit Notice'
                      : 'Official Unit Circular'}
                  </span>
                </div>
                <h3
                  id="notice-circular-title"
                  className="font-jakarta text-2xl font-extrabold text-[#151A2B] dark:text-white leading-snug"
                >
                  {previewNotice.title}
                </h3>
              </div>

              <div className="rounded-2xl bg-[#FFF6F9] dark:bg-[#22151E] border border-[#F0D5DE] dark:border-white/10 p-5 text-sm sm:text-[15px] text-[#2B252C] dark:text-[#E2D6DC] leading-[1.8] whitespace-pre-wrap">
                {previewNotice.message}
              </div>

              <div className="text-xs text-[#645960] dark:text-[#BBAAB2] flex flex-wrap items-center justify-between gap-2 pt-1">
                <span>
                  Issued by{' '}
                  <strong className="text-[#1A161D] dark:text-white">
                    {previewNotice.createdBy}
                  </strong>
                </span>
                <span className="font-mono tabular-nums">
                  Helpline: {siteSettings.helplinePhone}
                </span>
              </div>

              <div className="no-print flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#F0DCE3] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-[#E6C3CF] dark:border-white/15 text-xs sm:text-sm font-semibold text-[#3B2A32] dark:text-[#E6ECF5] hover:bg-[#FCECF1] dark:hover:bg-white/5 inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCircular(previewNotice)}
                  className="min-h-[40px] px-5 py-2 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] hover:from-[#62081D] hover:to-[#951734] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shadow-[0_8px_18px_-6px_rgba(128,16,42,0.5)] transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download Circular</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
