import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Heart,
  MapPin,
  Megaphone,
  Star,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  AchievementItem,
  DonationCamp,
  DonationCampaignItem,
  EventNewsItem,
  ImpactTabKey,
  OnGoingProjectItem,
} from '../../types';
import { DEFAULT_ACHIEVEMENTS } from '../../data/defaultSiteContent';
import impactSpotlightCamp from '../../assets/images/impact_spotlight_camp.png';
import impactMissionDropLogo from '../../assets/images/impact_mission_drop_logo.png';
import campusBackdrop from '../../assets/images/footer_szmc_building_clean.png';
import campDrivePhoto from '../../assets/images/community_camp_drive_1797318850995.jpg';
import orientationSeminarPhoto from '../../assets/images/event_orientation_seminar_1797408657324.jpg';
import freeMedicalCampPhoto from '../../assets/images/project_free_medical_camp_1797408657759.jpg';
import winterBlanketReliefPhoto from '../../assets/images/project_winter_blanket_relief_1797408656205.jpg';

interface UnifiedImpactItem {
  id: string;
  badgeLabel: string;
  badgeIcon: 'drop' | 'star' | 'heart' | 'users' | 'trophy' | 'megaphone';
  title: string;
  excerpt: string;
  dateLabel: string;
  venueLabel: string;
  impactCountLabel?: string;
  imageUrl: string;
  paragraphs: string[];
  actionLabel: string;
  actionTab: string;
}

interface CompactImpactHubSectionProps {
  events: EventNewsItem[];
  projects: OnGoingProjectItem[];
  campaigns: DonationCampaignItem[];
  achievements?: AchievementItem[];
  camps: DonationCamp[];
  onDonateBlood: () => void;
  onNavigateTab: (tab: string) => void;
  switcherControl?: React.ReactNode;
}

const IMPACT_TABS: Array<{
  key: ImpactTabKey;
  label: string;
  icon: 'megaphone' | 'star' | 'heart' | 'trophy';
}> = [
  { key: 'latest_news', label: 'Latest News', icon: 'megaphone' },
  { key: 'upcoming_events', label: 'Upcoming Events', icon: 'star' },
  { key: 'our_campaigns', label: 'Our Campaigns', icon: 'heart' },
  { key: 'achievements', label: 'Achievements', icon: 'trophy' },
];

const BADGE_ICON_MAP = {
  drop: Droplet,
  star: Star,
  heart: Heart,
  users: Users,
  trophy: Trophy,
  megaphone: Megaphone,
};

function formatCampDate(iso: string): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Date(parsed).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function mapEventBadgeIcon(category: EventNewsItem['category']): UnifiedImpactItem['badgeIcon'] {
  switch (category) {
    case 'Blood Drive':
      return 'drop';
    case 'Health Camp':
      return 'star';
    case 'Humanitarian Relief':
      return 'heart';
    default:
      return 'users';
  }
}

function mapEventBadgeLabel(category: EventNewsItem['category']): string {
  switch (category) {
    case 'Blood Drive':
      return 'Campaign';
    case 'Health Camp':
      return 'Event';
    case 'Humanitarian Relief':
      return 'Humanitarian';
    default:
      return 'Community';
  }
}

const FallbackImageBox: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FDE7EC] via-[#F9D0D9] to-[#F3BAC7] dark:from-[#3A1220] dark:via-[#2A0D18] dark:to-[#1F0911] p-4 text-center">
    <Droplet className="w-7 h-7 text-[#BE123C]/70 dark:text-[#F8A4B8]" strokeWidth={1.8} />
    <span className="text-[11px] font-semibold text-[#7A0C26] dark:text-[#FAD1DB] line-clamp-2">
      {title}
    </span>
  </div>
);

const ImpactImage: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <FallbackImageBox title={alt} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const CompactImpactHubSection: React.FC<CompactImpactHubSectionProps> = ({
  events,
  projects,
  campaigns,
  achievements = DEFAULT_ACHIEVEMENTS,
  camps,
  onDonateBlood,
  onNavigateTab,
  switcherControl,
}) => {
  const [activeTab, setActiveTab] = useState<ImpactTabKey>('latest_news');
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedItem, setSelectedItem] = useState<UnifiedImpactItem | null>(null);
  const touchStartX = useRef<number | null>(null);

  const tabCollections = useMemo<Record<ImpactTabKey, UnifiedImpactItem[]>>(() => {
    const normalizedEvents: UnifiedImpactItem[] = events.map((ev) => ({
      id: `evt-${ev.id}`,
      badgeLabel: mapEventBadgeLabel(ev.category),
      badgeIcon: mapEventBadgeIcon(ev.category),
      title: ev.titleEn,
      excerpt: ev.summary,
      dateLabel: ev.displayDate,
      venueLabel: ev.venue,
      imageUrl: ev.imageUrl,
      paragraphs: ev.paragraphs?.length ? ev.paragraphs : [ev.summary],
      actionLabel: 'Events & News Archive',
      actionTab: 'events_news',
    }));

    const normalizedProjects: UnifiedImpactItem[] = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      badgeLabel: proj.category.includes('Humanitarian')
        ? 'Humanitarian'
        : proj.category.includes('Community') || proj.category.includes('Campus')
          ? 'Community'
          : 'Campaign',
      badgeIcon: proj.category.includes('Humanitarian')
        ? 'heart'
        : proj.category.includes('Community') || proj.category.includes('Campus')
          ? 'users'
          : 'drop',
      title: proj.title,
      excerpt: proj.shortDescription,
      dateLabel: proj.cadence,
      venueLabel: proj.location,
      imageUrl: proj.imageUrl,
      paragraphs: [proj.fullOverview, ...(proj.highlights || [])],
      actionLabel: proj.actionLabel || 'Explore Our Works',
      actionTab: proj.actionTab || 'our_works',
    }));

    const normalizedCampaigns: UnifiedImpactItem[] = campaigns.map((camp) => ({
      id: `camp-fund-${camp.id}`,
      badgeLabel: camp.accentTone === 'emerald' ? 'Humanitarian' : 'Campaign',
      badgeIcon: camp.accentTone === 'emerald' ? 'heart' : 'drop',
      title: camp.title,
      excerpt: camp.description,
      dateLabel: camp.subtitle,
      venueLabel: 'SZMC Unit, Bogura',
      impactCountLabel: camp.impactNote,
      imageUrl: camp.imageUrl,
      paragraphs: [
        camp.description,
        ...(camp.whatSupportCovers || []),
        camp.inKindAccepted ? `In-kind support accepted: ${camp.inKindAccepted}` : '',
      ].filter(Boolean),
      actionLabel: 'Explore Campaigns',
      actionTab: 'our_works',
    }));

    const normalizedCamps: UnifiedImpactItem[] = camps
      .filter((c) => c.status === 'upcoming' || c.status === 'live')
      .map((c) => ({
        id: `upcoming-camp-${c.id}`,
        badgeLabel: c.status === 'live' ? 'Live Drive' : 'Upcoming',
        badgeIcon: 'star',
        title: c.name,
        excerpt: c.description,
        dateLabel: formatCampDate(c.date),
        venueLabel: c.location,
        impactCountLabel: `${c.registeredDonorsCount}+ Registered`,
        imageUrl: campDrivePhoto,
        paragraphs: [
          c.description,
          `Schedule: ${formatCampDate(c.date)} · ${c.time}`,
          `Organized by ${c.organizer} at ${c.location}.`,
        ],
        actionLabel: 'View Upcoming Camps',
        actionTab: 'camps',
      }));

    const normalizedAchievements: UnifiedImpactItem[] = (
      achievements.length > 0 ? achievements : DEFAULT_ACHIEVEMENTS
    ).map((ach) => ({
      id: `ach-${ach.id}`,
      badgeLabel: ach.badgeLabel || 'Achievement',
      badgeIcon: 'trophy',
      title: ach.title,
      excerpt: ach.summary,
      dateLabel: ach.displayDate,
      venueLabel: ach.venue,
      impactCountLabel: ach.impactLabel,
      imageUrl: ach.imageUrl,
      paragraphs: ach.paragraphs?.length ? ach.paragraphs : [ach.summary],
      actionLabel: 'Explore Community',
      actionTab: 'community',
    }));

    // Flagship spotlight for Latest News matching the screenshot composition & clean real copy
    const flagshipDrive: UnifiedImpactItem = {
      id: 'flagship-mega-camp-2026',
      badgeLabel: 'Campaign',
      badgeIcon: 'drop',
      title: 'Mega Blood Donation Camp 2026',
      excerpt:
        'A successful blood donation camp was organized by Sondhani, SZMC Unit, Bogura with the participation of over 500+ donors from across the campus.',
      dateLabel: '15 Nov 2026',
      venueLabel: 'SZMC Campus, Bogura',
      impactCountLabel: '500+ Donors',
      imageUrl: impactSpotlightCamp,
      paragraphs: [
        'Sondhani, Shaheed Ziaur Rahman Medical College (SZMC) Unit hosted its flagship annual Mega Blood Donation Camp on the main campus courtyard with support from faculty advisors, intern doctors, and student volunteers.',
        'Over 500+ voluntary donors participated across screening, ABO/Rh grouping, and safe collection booths, strengthening emergency blood availability for SZMC Hospital surgical, obstetric, and pediatric wards.',
        'Every verified donor received official digital recognition with QR-verifiable certificates of honour.',
      ],
      actionLabel: 'Explore Events & News',
      actionTab: 'events_news',
    };

    const latestLowerCards: UnifiedImpactItem[] = [
      normalizedEvents.find((e) => e.id.includes('orientation')) || {
        id: 'latest-card-seminar',
        badgeLabel: 'Event',
        badgeIcon: 'star',
        title: 'Health Awareness Seminar 2026',
        excerpt:
          'Sondhani organized a health awareness seminar on “Blood Donation & Its Benefits” for students and visitors.',
        dateLabel: '10 Oct 2026',
        venueLabel: 'SZMC Main Lecture Gallery, Bogura',
        imageUrl: orientationSeminarPhoto,
        paragraphs: [
          'Medical students and faculty speakers shared practical guidance on voluntary blood donation eligibility, 90-day recovery safety, and community health advocacy.',
        ],
        actionLabel: 'View Events & News',
        actionTab: 'events_news',
      },
      normalizedEvents.find((e) => e.id.includes('winter') || e.badgeLabel === 'Humanitarian') || {
        id: 'latest-card-relief',
        badgeLabel: 'Humanitarian',
        badgeIcon: 'heart',
        title: 'Winter & Relief Campaign',
        excerpt:
          'Sondhani stood beside vulnerable families across Bogura with essential humanitarian relief materials.',
        dateLabel: '02 Sep 2026',
        venueLabel: 'Bogura Sadar Outreach',
        imageUrl: winterBlanketReliefPhoto,
        paragraphs: [
          'Student volunteer teams organized collection drives and dignified field distributions for rural and underserved households.',
        ],
        actionLabel: 'Explore Campaigns',
        actionTab: 'our_works',
      },
      normalizedEvents.find((e) => e.id.includes('rural-medical')) || {
        id: 'latest-card-community',
        badgeLabel: 'Community',
        badgeIcon: 'users',
        title: 'Together for a Healthier Tomorrow',
        excerpt:
          'A free community health camp was successfully conducted in rural unions across Bogura.',
        dateLabel: '20 Aug 2026',
        venueLabel: 'Shibganj Union, Bogura',
        imageUrl: freeMedicalCampPhoto,
        paragraphs: [
          'Volunteer physicians and senior medical students offered free primary consultations, glucose checks, blood pressure screening, and prescribed medicines.',
        ],
        actionLabel: 'Explore Community',
        actionTab: 'community',
      },
    ];

    const upcomingItems: UnifiedImpactItem[] = [
      ...normalizedCamps,
      ...normalizedEvents.filter((e) => e.badgeLabel === 'Event' || e.badgeLabel === 'Community'),
    ];

    const campaignItems: UnifiedImpactItem[] = [
      flagshipDrive,
      ...normalizedCampaigns,
      ...normalizedProjects,
    ];

    return {
      latest_news: [flagshipDrive, ...latestLowerCards, ...normalizedEvents.slice(0, 2)],
      upcoming_events: upcomingItems.length > 0 ? upcomingItems : [flagshipDrive, ...latestLowerCards],
      our_campaigns: campaignItems.length > 0 ? campaignItems : [flagshipDrive],
      achievements: normalizedAchievements,
    };
  }, [achievements, campaigns, camps, events, projects]);

  const activeItems = tabCollections[activeTab];
  const spotlightPool = useMemo(() => activeItems.slice(0, 4), [activeItems]);
  const safeSlideIndex = spotlightPool.length > 0 ? slideIndex % spotlightPool.length : 0;
  const activeSpotlight = spotlightPool[safeSlideIndex] ?? activeItems[0];

  const lowerCards = useMemo(() => {
    const rest = activeItems.filter((item) => item.id !== activeSpotlight?.id);
    if (rest.length >= 3) return rest.slice(0, 3);
    // Pad smoothly from other items only if current tab is sparse
    const fallbackPool = tabCollections.latest_news.filter(
      (item) => item.id !== activeSpotlight?.id && !rest.some((r) => r.id === item.id)
    );
    return [...rest, ...fallbackPool].slice(0, 3);
  }, [activeItems, activeSpotlight?.id, tabCollections.latest_news]);

  const handleSelectTab = (key: ImpactTabKey) => {
    setActiveTab(key);
    setSlideIndex(0);
  };

  const handlePrevSlide = () => {
    if (spotlightPool.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length);
  };

  const handleNextSlide = () => {
    if (spotlightPool.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % spotlightPool.length);
  };

  const renderBadge = (item: UnifiedImpactItem, overlay = false) => {
    const Icon = BADGE_ICON_MAP[item.badgeIcon];
    return (
      <span
        className={
          overlay
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#1B1016]/92 text-[#B8102C] dark:text-[#FCA5B8] text-[11px] font-semibold shadow-[0_4px_12px_-4px_rgba(15,23,42,0.25)] backdrop-blur-sm whitespace-nowrap'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFEBEF] dark:bg-[#3A1220] text-[#B8102C] dark:text-[#FCA5B8] text-[11px] font-semibold whitespace-nowrap'
        }
      >
        <Icon className="w-3 h-3 shrink-0" strokeWidth={2.2} />
        <span>{item.badgeLabel}</span>
      </span>
    );
  };

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  return (
    <section
      aria-labelledby="compact-impact-hub-heading"
      className="relative overflow-hidden py-7 sm:py-9 lg:py-10 bg-gradient-to-b from-[#FFF8F9] via-[#FFF9FA] to-[#FFF2F5] dark:from-[#120A0E] dark:via-[#150C11] dark:to-[#1B0E14] border-t border-[#F4DCE1]/80 dark:border-white/10"
    >
      {/* Top Translucent Rose Diagonal Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute top-0 left-0 w-full h-44 sm:h-56 opacity-90 dark:opacity-20"
      >
        <path
          d="M0 0 L420 0 C310 62, 165 120, 0 190 Z"
          fill="#FAD7DF"
          fillOpacity="0.45"
        />
        <path
          d="M0 40 C160 15, 290 0, 520 0 L0 120 Z"
          fill="#F6BAC8"
          fillOpacity="0.28"
        />
        <path
          d="M1440 0 L1020 0 C1140 70, 1280 130, 1440 205 Z"
          fill="#FAD7DF"
          fillOpacity="0.48"
        />
        <path
          d="M1440 50 C1300 22, 1180 8, 990 0 L1440 135 Z"
          fill="#F6BAC8"
          fillOpacity="0.3"
        />
      </svg>

      {/* Bottom Faded SZMC Campus Silhouette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden"
      >
        <img
          src={campusBackdrop}
          alt=""
          className="w-full h-full object-cover object-bottom opacity-[0.22] dark:opacity-[0.12] mix-blend-multiply dark:mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFF7F9] via-[#FFF7F9]/55 to-transparent dark:from-[#160D12] dark:via-[#160D12]/65 dark:to-transparent" />
      </div>

      {/* Bottom-Left Glossy Crimson Wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 96"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute left-0 bottom-0 w-72 sm:w-96 h-16 sm:h-20"
      >
        <defs>
          <linearGradient id="impact-bottom-wave" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#8F0A22" />
          </linearGradient>
        </defs>
        <path
          d="M0 16 C85 8, 165 38, 255 64 C315 81, 368 90, 420 96 L0 96 Z"
          fill="url(#impact-bottom-wave)"
          fillOpacity="0.92"
        />
      </svg>

      {switcherControl}

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F3] dark:bg-[#2F111B] border border-[#F3CCD5] dark:border-[#6A283A] text-[#B8102C] dark:text-[#FCA5B8] text-[11.5px] font-semibold">
            <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            <span>Events &amp; News</span>
          </div>

          <h2
            id="compact-impact-hub-heading"
            className="font-inter text-[28px] sm:text-[34px] lg:text-[38px] font-extrabold tracking-[-0.025em] leading-[1.12] text-[#141824] dark:text-white [text-wrap:balance]"
          >
            Our Journey, <span className="text-[#B8102C] dark:text-[#FB7185]">Our Impact</span>
          </h2>

          <p className="text-[12.5px] sm:text-[13.5px] text-[#3E4554] dark:text-rose-100/80 leading-snug">
            Together, we create a healthier, kinder and more compassionate community.
          </p>

          {/* Thin fading rule with centered blood drop */}
          <div aria-hidden="true" className="flex items-center justify-center gap-3 pt-1 max-w-sm mx-auto">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#DC7387]/75 dark:to-rose-400/50" />
            <Droplet className="w-3.5 h-3.5 fill-[#B8102C] text-[#B8102C] dark:fill-rose-400 dark:text-rose-400 shrink-0" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#DC7387]/75 dark:to-rose-400/50" />
          </div>
        </div>

        {/* 4-Tab Segmented Filter Tray */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Impact highlights categories"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white/95 dark:bg-[#1E1117]/95 border border-[#F0DCE0] dark:border-white/12 shadow-[0_8px_24px_-12px_rgba(110,18,38,0.18)] max-w-full overflow-x-auto"
          >
            {IMPACT_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              const TabIcon =
                tab.icon === 'megaphone'
                  ? Megaphone
                  : tab.icon === 'star'
                    ? Star
                    : tab.icon === 'heart'
                      ? Heart
                      : Trophy;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectTab(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4.5 py-2 rounded-full font-inter text-[12px] sm:text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C] ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D91B3A] to-[#8F0A22] text-white shadow-[0_6px_16px_-6px_rgba(184,16,44,0.55)]'
                      : 'text-[#1E2430] dark:text-rose-100/85 hover:bg-[#FFF0F3] dark:hover:bg-white/10'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.1} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured 50/50 Spotlight Carousel Card */}
        {activeSpotlight && (
          <div
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') handlePrevSlide();
              if (e.key === 'ArrowRight') handleNextSlide();
            }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 45) {
                if (delta < 0) handleNextSlide();
                else handlePrevSlide();
              }
            }}
            className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-[20px] overflow-hidden bg-white dark:bg-[#1E1218] border border-[#F0DCE0] dark:border-white/12 shadow-[0_14px_34px_-16px_rgba(120,20,42,0.18)]"
          >
            {/* Left Half Full-Bleed Photo */}
            <div className="lg:col-span-6 relative aspect-[16/9] lg:aspect-auto lg:min-h-[268px] lg:max-h-[296px] overflow-hidden bg-[#F9DCE2] dark:bg-[#2B141D]">
              <ImpactImage
                src={activeSpotlight.imageUrl}
                alt={activeSpotlight.title}
                className="w-full h-full object-cover object-center transition-transform duration-300"
              />
            </div>

            {/* Right Half Editorial Content + Subtle Watermark */}
            <div className="lg:col-span-6 relative flex flex-col justify-between p-5 sm:p-6 lg:px-7 lg:py-5 overflow-hidden bg-gradient-to-br from-white via-white to-[#FFF4F6] dark:from-[#1E1218] dark:via-[#1E1218] dark:to-[#29131D]">
              {/* Subtle Decorative Drop + Heart Watermark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 180 150"
                className="pointer-events-none select-none absolute -right-4 -bottom-4 w-44 h-36 opacity-[0.18] dark:opacity-[0.12]"
              >
                <path
                  d="M78 16 C78 16, 26 70, 26 102 C26 130, 49 150, 78 150 C107 150, 130 130, 130 102 C130 70, 78 16, 78 16 Z"
                  fill="#F4728D"
                />
                <path
                  d="M78 58 C78 58, 50 86, 50 104 C50 119, 63 130, 78 130 C93 130, 106 119, 106 104 C106 86, 78 58, 78 58 Z"
                  fill="#FFF4F6"
                />
                <path
                  d="M138 38 C131 28, 114 31, 114 44 C114 55, 138 69, 138 69 C138 69, 162 55, 162 44 C162 31, 145 28, 138 38 Z"
                  fill="#F79AB0"
                />
              </svg>

              <div className="relative z-10 space-y-2.5">
                {/* Top Row: Category Badge + Carousel Counter & Arrows */}
                <div className="flex items-center justify-between gap-3">
                  {renderBadge(activeSpotlight)}

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-inter text-[11.5px] font-bold tabular-nums text-[#6B7280] dark:text-rose-200/75">
                      <span className="text-[#B8102C] dark:text-rose-400">
                        {String(safeSlideIndex + 1).padStart(2, '0')}
                      </span>{' '}
                      / {String(spotlightPool.length).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous spotlight item"
                      disabled={spotlightPool.length <= 1}
                      className="w-7 h-7 rounded-full border border-[#F0CCD4] dark:border-white/20 bg-white dark:bg-[#2A151E] hover:bg-[#FFF0F3] dark:hover:bg-white/10 text-[#8F0A22] dark:text-rose-200 inline-flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C]"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next spotlight item"
                      disabled={spotlightPool.length <= 1}
                      className="w-7 h-7 rounded-full border border-[#F0CCD4] dark:border-white/20 bg-white dark:bg-[#2A151E] hover:bg-[#FFF0F3] dark:hover:bg-white/10 text-[#8F0A22] dark:text-rose-200 inline-flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C]"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Excerpt */}
                <h3 className="font-inter text-[20px] sm:text-[23px] font-extrabold tracking-[-0.02em] leading-[1.2] text-[#141824] dark:text-white line-clamp-2">
                  {activeSpotlight.title}
                </h3>
                <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#434B5C] dark:text-rose-100/80 line-clamp-2">
                  {activeSpotlight.excerpt}
                </p>

                {/* Metadata Row */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5 text-[11.5px] font-medium text-[#2F3645] dark:text-rose-100/85">
                  <span className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                    <Calendar className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400 shrink-0" />
                    <span>{activeSpotlight.dateLabel}</span>
                  </span>
                  <span aria-hidden="true" className="text-[#E6BAC3] dark:text-white/20 hidden sm:inline">|</span>
                  <span className="inline-flex items-center gap-1.5 truncate max-w-[210px]">
                    <MapPin className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400 shrink-0" />
                    <span className="truncate">{activeSpotlight.venueLabel}</span>
                  </span>
                  {activeSpotlight.impactCountLabel && (
                    <>
                      <span aria-hidden="true" className="text-[#E6BAC3] dark:text-white/20 hidden sm:inline">|</span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <Users className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400 shrink-0" />
                        <span className="truncate max-w-[180px]">{activeSpotlight.impactCountLabel}</span>
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="relative z-10 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedItem(activeSpotlight)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#A50F2B] to-[#7D0A21] hover:from-[#BE123C] hover:to-[#8F0A22] text-white text-[12.5px] font-semibold shadow-[0_8px_18px_-8px_rgba(143,10,34,0.65)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C] focus-visible:ring-offset-2"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom 4-Column Row: 3 Article Cards + 1 Blush Mission CTA Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_0.78fr] gap-3.5 sm:gap-4 items-stretch">
          {lowerCards.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col rounded-[16px] overflow-hidden bg-white dark:bg-[#1E1218] border border-[#F0DCE0] dark:border-white/12 shadow-[0_10px_26px_-16px_rgba(120,20,42,0.16)] hover:-translate-y-0.5 transition-transform duration-200"
            >
              {/* Card Image with Floating Badge */}
              <div className="relative aspect-[16/9] overflow-hidden bg-[#F9DCE2] dark:bg-[#2B141D]">
                <ImpactImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5">{renderBadge(item, true)}</div>
              </div>

              {/* Card Body */}
              <div className="flex flex-col flex-1 justify-between p-3.5 sm:p-4 gap-3">
                <div className="space-y-1.5">
                  <h4 className="font-inter text-[14px] sm:text-[14.5px] font-bold leading-snug text-[#141824] dark:text-white line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-[11.5px] sm:text-[12px] leading-relaxed text-[#4B5563] dark:text-rose-100/75 line-clamp-2">
                    {item.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F6E6EA] dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#3E4554] dark:text-rose-100/80 tabular-nums truncate">
                    <Calendar className="w-3 h-3 text-[#B8102C] dark:text-rose-400 shrink-0" />
                    <span className="truncate">{item.dateLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#B8102C] dark:text-rose-400 hover:text-[#7D0A21] dark:hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C] rounded"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Right-Hand Blush Mission CTA Card */}
          <aside className="flex flex-col items-center justify-center text-center rounded-[16px] p-5 bg-gradient-to-b from-[#FFE6EC] via-[#FFE2E8] to-[#FFDCE4] dark:from-[#36111F] dark:via-[#2C0E19] dark:to-[#240B14] border border-[#F3B8C6] dark:border-[#7B2B41] shadow-[0_12px_28px_-16px_rgba(184,16,44,0.22)]">
            <img
              src={impactMissionDropLogo}
              alt="Sondhani blood drop logo"
              className="w-12 h-14 object-contain mb-2 drop-shadow-[0_6px_12px_rgba(184,16,44,0.22)]"
            />
            <h4 className="font-inter text-[19px] sm:text-[20px] font-extrabold leading-[1.16] tracking-[-0.02em] text-[#141824] dark:text-white">
              Be a Part
              <br />
              <span className="text-[#8F0A22] dark:text-rose-300">of Our Mission</span>
            </h4>
            <p className="mt-2 text-[11.5px] leading-snug text-[#46363C] dark:text-rose-100/80 max-w-[190px]">
              Together, we can save more lives and build a healthier community.
            </p>
            <button
              type="button"
              onClick={onDonateBlood}
              className="mt-3.5 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#A50F2B] to-[#7D0A21] hover:from-[#BE123C] hover:to-[#8F0A22] text-white text-[12px] font-semibold shadow-[0_8px_18px_-8px_rgba(143,10,34,0.65)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8102C] focus-visible:ring-offset-2"
            >
              <span>Donate Blood</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <div className="mt-3.5 flex flex-col items-center">
              <span className="font-serif italic font-bold text-[19px] leading-none text-[#C8102E] dark:text-rose-300 -rotate-3">
                Together for Life
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 120 12"
                className="w-24 h-2.5 mt-0.5 text-[#E11D48] dark:text-rose-300"
              >
                <path
                  d="M6 8 Q58 1 114 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </svg>
            </div>
          </aside>
        </div>
      </div>

      {/* Unified Item Reader Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="impact-reader-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1E1218] border border-[#F0DCE0] dark:border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Close reader"
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 dark:bg-[#140A0E]/90 text-[#1F2937] dark:text-white border border-[#E5D5DA] dark:border-white/20 inline-flex items-center justify-center hover:bg-[#FFF0F3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[16/9] bg-[#F9DCE2] dark:bg-[#2B141D]">
              <ImpactImage
                src={selectedItem.imageUrl}
                alt={selectedItem.title}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-3 left-3">{renderBadge(selectedItem, true)}</div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-2">
                <h3
                  id="impact-reader-title"
                  className="font-inter text-xl font-extrabold leading-tight text-[#141824] dark:text-white"
                >
                  {selectedItem.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#525A6B] dark:text-rose-100/75">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400" />
                    {selectedItem.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400" />
                    {selectedItem.venueLabel}
                  </span>
                  {selectedItem.impactCountLabel && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#B8102C] dark:text-rose-400" />
                      {selectedItem.impactCountLabel}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 text-sm leading-relaxed text-[#374151] dark:text-rose-100/85">
                {selectedItem.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#F4E3E7] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-full border border-[#E5D5DA] dark:border-white/20 text-xs font-semibold text-[#374151] dark:text-rose-100 hover:bg-[#FFF5F7] dark:hover:bg-white/10 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedItem.actionTab;
                    setSelectedItem(null);
                    onNavigateTab(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#A50F2B] to-[#7D0A21] text-white text-xs font-semibold hover:brightness-110 cursor-pointer"
                >
                  <span>{selectedItem.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
