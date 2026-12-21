import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Clapperboard,
  Droplet,
  Eye,
  Heart,
  Home,
  Info,
  Menu,
  Moon,
  Play,
  PlaySquare,
  Settings,
  Share2,
  Star,
  Sun,
  Users,
  X,
} from 'lucide-react';
import type { CommunityPost, Donor } from '../../types';
import {
  buildFacebookSharerUrl,
  buildStoryShareUrl,
  formatCompactCount,
  normalizeVideoCategory,
  VIDEO_STORY_CATEGORIES,
} from '../../utils/youtubeUtils';
import {
  DONOR_STORIES_HERO_BG,
  FEATURED_DONOR_DEFAULT_PORTRAIT,
  resolveFeaturedDonorCard,
  resolveStoryThumbnailMeta,
} from '../../data/donorStoriesDefaults';
import {
  ExploreAllStoriesModal,
  VideoThumbnail,
} from '../community/SondhaniOriginalsSection';
import { ShareVideoFacebookModal } from './ShareVideoFacebookModal';
import { SubpageBackBar } from '../common/SmartBackNav';

interface DonorStoriesPageProps {
  posts: CommunityPost[];
  donors: Donor[];
  currentDonor: Donor | null;
  isExecutive: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigateTab: (tab: string) => void;
  onOpenRequestModal: () => void;
  onOpenAuthModal: () => void;
  onPlayStory: (story: CommunityPost) => void;
  onToggleLike: (storyId: string) => void;
  onOpenAdminStories?: () => void;
  onPreviewCustomVideo?: (videoId: string, title: string) => void;
  onNotify?: (msg: string) => void;
  backLabel?: string;
  onBack?: () => void;
}

const FILTER_TABS = ['All Stories', ...VIDEO_STORY_CATEGORIES] as const;

const SondhaniDropMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 56" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 2C24 2 5 24.5 5 37.5C5 47.7 13.5 55 24 55C34.5 55 43 47.7 43 37.5C43 24.5 24 2 24 2Z"
      fill="#C8102E"
    />
    <path
      d="M24 44.5C24 44.5 14.5 38.6 14.5 32.1C14.5 28.9 17 26.5 19.9 26.5C21.8 26.5 23.3 27.6 24 28.9C24.7 27.6 26.2 26.5 28.1 26.5C31 26.5 33.5 28.9 33.5 32.1C33.5 38.6 24 44.5 24 44.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

const CtaHandsDropEmblem: React.FC = () => (
  <svg viewBox="0 0 64 78" fill="none" className="w-[58px] h-[72px] shrink-0" aria-hidden="true">
    <path
      d="M32 3C32 3 9 30 9 47C9 59.7 19.3 70 32 70C44.7 70 55 59.7 55 47C55 30 32 3 32 3Z"
      fill="#C8102E"
    />
    {/* Soft inner heart */}
    <path
      d="M32 45C32 45 21 38.3 21 30.8C21 27.2 23.9 24.5 27.2 24.5C29.4 24.5 31.2 25.8 32 27.4C32.8 25.8 34.6 24.5 36.8 24.5C40.1 24.5 43 27.2 43 30.8C43 38.3 32 45 32 45Z"
      fill="#FFFFFF"
    />
    {/* Cradle hands curve at base */}
    <path
      d="M15.5 51.5C18.5 58 24.7 62.5 32 62.5C39.3 62.5 45.5 58 48.5 51.5"
      stroke="#FFFFFF"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M19 46.5C21.5 51 25.7 55 32 55C38.3 55 42.5 51 45 46.5"
      stroke="#FCD2DA"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.9"
    />
  </svg>
);

export const DonorStoriesPage: React.FC<DonorStoriesPageProps> = ({
  posts,
  donors,
  currentDonor,
  isExecutive,
  darkMode,
  onToggleDarkMode,
  onNavigateTab,
  onOpenRequestModal,
  onOpenAuthModal,
  onPlayStory,
  onToggleLike,
  onOpenAdminStories,
  onPreviewCustomVideo,
  onNotify,
  backLabel,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Stories');
  const [exploreOpen, setExploreOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shareOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sondhani.org';

  const publishedStories = useMemo(
    () =>
      posts.filter(
        (p) => p.postType === 'video_story' && p.isPublished !== false && Boolean(p.videoId)
      ),
    [posts]
  );

  const featuredStory = useMemo(() => {
    if (publishedStories.length === 0) return null;
    return publishedStories.find((s) => s.isFeaturedStory) ?? publishedStories[0];
  }, [publishedStories]);

  const featuredCard = useMemo(
    () => (featuredStory ? resolveFeaturedDonorCard(featuredStory, donors) : null),
    [featuredStory, donors]
  );

  const visibleGridStories = useMemo(() => {
    if (selectedCategory === 'All Stories') return publishedStories;
    return publishedStories.filter(
      (s) => normalizeVideoCategory(s.videoCategory) === selectedCategory
    );
  }, [publishedStories, selectedCategory]);

  const scrollToGrid = () => {
    const el = document.getElementById('donor-stories-grid');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLikeClick = (e: React.MouseEvent, storyId: string) => {
    e.stopPropagation();
    if (!currentDonor) {
      onOpenAuthModal();
      return;
    }
    onToggleLike(storyId);
  };

  const moreLinks = [
    { id: 'community', label: 'Community Feed' },
    { id: 'camps', label: 'Camps & Drives' },
    { id: 'blood_requests', label: 'Blood Requests' },
    { id: 'leaderboard', label: 'Top Donors Leaderboard' },
    { id: 'committee', label: 'Executive Committee' },
    { id: 'events', label: 'Events & News' },
    { id: 'contact', label: 'Contact & Help' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#110B10] text-[#14121B] dark:text-white flex flex-col">
      {/* BAND A + B: Overlaid Transparent Header + Full-Bleed Dark Maroon Podcast Hero */}
      <section className="relative w-full overflow-hidden bg-[#1B0409] min-h-[470px] lg:min-h-[530px] xl:min-h-[560px]">
        {/* Background studio podcast mic photo */}
        <img
          src={DONOR_STORIES_HERO_BG}
          alt="SZMC doctor speaking into a podcast microphone for Sondhani Originals"
          className="absolute inset-0 w-full h-full object-cover object-[56%_20%] pointer-events-none select-none"
        />

        {/* Layered burgundy-maroon editorial scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,#1A0308_0%,rgba(44,5,14,0.92)_32%,rgba(74,9,24,0.52)_56%,rgba(88,12,28,0.42)_78%,rgba(104,16,35,0.68)_100%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,2,6,0.72)_0%,rgba(18,2,6,0.08)_28%,rgba(18,2,6,0.22)_72%,rgba(22,3,8,0.65)_100%)] pointer-events-none"
        />

        {/* Overlaid Transparent Dark Navbar (Band A) */}
        <header className="relative z-30 w-full">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 h-[76px] flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => onNavigateTab('home')}
              className="flex items-center gap-2.5 shrink-0 cursor-pointer text-left focus:outline-none"
            >
              <SondhaniDropMark className="w-9 h-10 shrink-0 drop-shadow-[0_4px_12px_rgba(200,16,46,0.45)]" />
              <div className="leading-none">
                <span className="block font-jakarta text-[22px] font-extrabold text-white tracking-[-0.02em]">
                  Sondhani
                </span>
                <span className="block text-[10.5px] font-medium text-white/80 tracking-[0.01em] mt-0.5">
                  Blood. Life. Together.
                </span>
              </div>
            </button>

            {/* Center Navigation (Desktop) */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 xl:gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('home')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Home className="w-4 h-4 opacity-90" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('find_blood')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Heart className="w-4 h-4 opacity-90" />
                <span>Donate</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('leaderboard')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Droplet className="w-4 h-4 opacity-90" />
                <span>Impact</span>
              </button>

              {/* Active Donor Stories Pill + bright red bottom bar */}
              <button
                type="button"
                aria-current="page"
                onClick={scrollToGrid}
                className="relative inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-[13.5px] font-bold text-white bg-[#4D121E]/78 border border-white/18 shadow-[0_8px_22px_rgba(0,0,0,0.3)] cursor-pointer whitespace-nowrap"
              >
                <PlaySquare className="w-4 h-4 text-white fill-white/15" />
                <span>Donor Stories</span>
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-[2px] h-[3px] rounded-full bg-[#E11D48] shadow-[0_0_12px_rgba(225,29,72,0.85)]"
                />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('about')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="w-4 h-4 opacity-90" />
                <span>About</span>
              </button>

              {/* More dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[10px] text-[13.5px] font-semibold text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>More</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
                </button>

                {moreOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      aria-hidden="true"
                      onClick={() => setMoreOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#2A0912]/96 backdrop-blur-xl border border-white/18 shadow-2xl py-2 z-30 text-white">
                      {moreLinks.map((link) => (
                        <button
                          key={link.id}
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onNavigateTab(link.id);
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] font-medium text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          {link.label}
                        </button>
                      ))}
                      <div className="my-1.5 border-t border-white/12" />
                      {currentDonor ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onNavigateTab(isExecutive ? 'admin' : 'dashboard');
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] font-medium text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          {isExecutive ? 'Admin Dashboard' : 'My Donor Account'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onOpenAuthModal();
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] font-medium text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          Sign In / Join
                        </button>
                      )}
                      {isExecutive && onOpenAdminStories && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onOpenAdminStories();
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] font-semibold text-[#FF8DA6] hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-2"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Manage Video Stories
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onToggleDarkMode();
                          setMoreOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-[13px] font-medium text-white/88 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-between"
                      >
                        <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                        {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </nav>

            {/* Right CTA + Mobile Menu */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenRequestModal}
                className="inline-flex items-center gap-2 rounded-full bg-[#B91026] hover:bg-[#9E0D20] text-white font-bold text-[13px] sm:text-[13.5px] px-4 sm:px-5 py-2.5 shadow-[0_8px_22px_rgba(185,16,38,0.45)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Droplet className="w-3.5 h-3.5 fill-white" />
                <span>Need Blood?</span>
                <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle menu"
                className="lg:hidden w-10 h-10 rounded-full bg-white/12 border border-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-[#22060E]/97 backdrop-blur-xl border-t border-white/12 px-5 py-4 space-y-1">
              {[
                { id: 'home', label: 'Home' },
                { id: 'find_blood', label: 'Donate / Find Blood' },
                { id: 'leaderboard', label: 'Impact & Leaderboard' },
                { id: 'donor_stories', label: 'Donor Stories' },
                { id: 'community', label: 'Community Feed' },
                { id: 'about', label: 'About Sondhani' },
                ...moreLinks.filter((l) => l.id !== 'community' && l.id !== 'leaderboard'),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (item.id === 'donor_stories') {
                      scrollToGrid();
                    } else {
                      onNavigateTab(item.id);
                    }
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    item.id === 'donor_stories'
                      ? 'bg-[#B91026]/30 text-white border border-[#E11D48]/50'
                      : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {isExecutive && onOpenAdminStories && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdminStories();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#FF8DA6] hover:bg-white/10 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Manage Video Stories
                </button>
              )}
            </div>
          )}
        </header>

        {/* Hero Content (Band B) */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-[52px] lg:pb-[60px] flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-8">
          {/* Left Hero Stack */}
          <div className="max-w-[540px] space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {onBack && backLabel && (
                <SubpageBackBar
                  visible={true}
                  label={backLabel}
                  variant="overlay_dark"
                  onBack={onBack}
                />
              )}
              <div className="inline-flex items-center gap-2 rounded-full bg-[#9B1125]/92 border border-white/16 px-3.5 py-1.5 shadow-sm">
                <span className="w-4 h-4 rounded-[4px] bg-white text-[#9B1125] flex items-center justify-center">
                  <Play className="w-2.5 h-2.5 fill-[#9B1125] ml-[1px]" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                  Sondhani Originals
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-jakarta font-extrabold text-[46px] sm:text-[60px] xl:text-[68px] leading-[1.02] tracking-[-0.03em]">
                <span className="text-white">Donor </span>
                <span className="text-[#F26472]">Stories</span>
              </h1>
              <p className="font-jakarta font-bold text-[20px] sm:text-[24px] xl:text-[26px] text-white/95 tracking-[-0.015em] leading-snug">
                The Stories Behind Every Drop
              </p>
            </div>

            <p className="text-[15.5px] sm:text-[17px] text-white/82 leading-[1.55] max-w-[430px]">
              Real stories. Real people. A movement of compassion from our medical community.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={scrollToGrid}
                className="inline-flex items-center gap-2.5 rounded-full bg-white hover:bg-rose-50 text-[#1E0A0F] font-bold text-[14px] px-5 py-3 shadow-[0_12px_30px_rgba(0,0,0,0.34)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#B91026] text-white flex items-center justify-center shrink-0">
                  <Play className="w-3 h-3 fill-white ml-[1px]" />
                </span>
                <span>Watch Our Stories</span>
                <ArrowRight className="w-4 h-4 text-[#1E0A0F]/75" />
              </button>

              {isExecutive && onOpenAdminStories && (
                <button
                  type="button"
                  onClick={onOpenAdminStories}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/82 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Manage Stories</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Floating Frosted-Glass Featured Donor Card */}
          {featuredStory && featuredCard && (
            <div className="relative w-full max-w-[412px] lg:w-[404px] shrink-0 lg:mt-4">
              {/* Overlapping Top-Left Crimson Badge */}
              <div className="absolute -top-4 left-5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#B91026] text-white text-[12.5px] font-bold px-3.5 py-1.5 shadow-[0_8px_20px_rgba(185,16,38,0.5)]">
                <Star className="w-3.5 h-3.5 fill-white text-white" />
                <span>Featured Donor</span>
              </div>

              <div className="rounded-[22px] bg-[#6B2736]/46 backdrop-blur-xl border border-white/26 shadow-[0_24px_60px_rgba(0,0,0,0.42)] p-4 sm:p-5 pt-7">
                <div className="flex items-stretch gap-4 sm:gap-5">
                  {/* Vertical Portrait */}
                  <div className="w-[126px] sm:w-[146px] min-h-[178px] sm:min-h-[198px] rounded-[14px] overflow-hidden shrink-0 border border-white/20 shadow-lg bg-[#2B0C14]">
                    <img
                      src={featuredCard.portraitUrl || FEATURED_DONOR_DEFAULT_PORTRAIT}
                      alt={featuredCard.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* Right Details Stack */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between text-white py-0.5">
                    <div>
                      <h2 className="font-jakarta text-[19px] sm:text-[20px] font-bold leading-tight text-white">
                        {featuredCard.name}
                      </h2>
                      <p className="text-[13px] text-white/82 font-medium mt-0.5">
                        {featuredCard.batch}
                      </p>

                      <div className="flex items-center gap-2 mt-3">
                        <Droplet className="w-5 h-5 text-[#E11D48] fill-[#E11D48] shrink-0" />
                        <div className="leading-none">
                          <span className="block text-[21px] font-extrabold tabular-nums text-white">
                            {featuredCard.donationLabel}
                          </span>
                          <span className="block text-[11.5px] font-medium text-white/80 mt-0.5">
                            Donations
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="my-2.5 space-y-1">
                      <p className="font-serif italic text-[14.5px] sm:text-[15px] leading-[1.45] text-white/95">
                        “{featuredCard.quote}”
                      </p>
                      <p className="text-[12.5px] text-white/82 font-medium">
                        {featuredCard.attribution}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onPlayStory(featuredStory)}
                      className="w-fit inline-flex items-center gap-2 rounded-full bg-white hover:bg-rose-50 text-[#1E0A0F] font-bold text-[12.5px] px-4 py-2 shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                    >
                      <span className="w-4.5 h-4.5 rounded-full bg-[#B91026] text-white flex items-center justify-center shrink-0">
                        <Play className="w-2.5 h-2.5 fill-white ml-[1px]" />
                      </span>
                      <span>{featuredCard.ctaLabel}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BAND C: Pure White Gallery Canvas */}
      <main id="donor-stories-grid" className="flex-1 bg-white dark:bg-[#110B10]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10">
          {/* Top Section Switcher: Sondhani Donor Stories | Community Feed */}
          <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
            <div
              role="tablist"
              aria-label="Community section switcher"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4F2F5] dark:bg-white/10 border border-[#EAECEF] dark:border-white/12 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={true}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#B91026] text-white shadow-[0_6px_16px_rgba(185,16,38,0.28)] cursor-default whitespace-nowrap min-h-[42px]"
              >
                <Clapperboard className="w-4 h-4" />
                <span>Sondhani Donor Stories</span>
                {publishedStories.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white tabular-nums">
                    {publishedStories.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={false}
                onClick={() => onNavigateTab('community')}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-[#2E2C36] dark:text-[#EAE0E6] hover:text-[#B91026] dark:hover:text-[#FF8DA6] hover:bg-white dark:hover:bg-white/10 transition-all cursor-pointer whitespace-nowrap min-h-[42px]"
              >
                <Users className="w-4 h-4 text-[#B91026] dark:text-[#FF8DA6]" />
                <span>Community Feed</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="bg-[#1877F2]/10 hover:bg-[#1877F2] text-[#1877F2] hover:text-white border border-[#1877F2]/25 rounded-full px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Share Video to Facebook</span>
            </button>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar max-w-full">
              {FILTER_TABS.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 rounded-full px-5 py-2 text-[13.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#B91026] text-white shadow-[0_6px_16px_rgba(185,16,38,0.28)]'
                        : 'bg-[#F1F2F4] dark:bg-white/10 text-[#2E2C36] dark:text-[#E5DCE1] hover:bg-[#E5E7EB] dark:hover:bg-white/16'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setExploreOpen(true)}
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#181620] dark:text-white hover:text-[#B91026] dark:hover:text-[#FF8DA6] transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              <span className="w-5 h-4 rounded-[4px] bg-[#B91026] text-white inline-flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-white ml-[1px]" />
              </span>
              <span>View All Videos</span>
              <ArrowRight className="w-4 h-4 opacity-70" />
            </button>
          </div>

          {/* 3-Column Video Card Grid + Trailing Blush CTA Card */}
          {visibleGridStories.length === 0 ? (
            <div className="rounded-2xl border border-[#EAECEF] dark:border-white/10 bg-[#FAFAFC] dark:bg-[#191118] py-16 px-6 text-center space-y-3">
              <p className="font-jakarta text-lg font-bold text-[#181622] dark:text-white">
                No donor stories in “{selectedCategory}” yet
              </p>
              <p className="text-sm text-[#5B5D69] dark:text-[#BFAEB8]">
                Try switching categories or view all published Sondhani Originals.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All Stories')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B91026] text-white text-sm font-semibold px-5 py-2.5 cursor-pointer hover:bg-[#9D0D20]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleGridStories.map((story) => {
                const thumbMeta = resolveStoryThumbnailMeta(story);
                const title = story.videoTitle || 'Donor Story';
                const seriesLabel = story.videoSeriesLabel || 'Donor Story';
                const speakerName = story.videoDonorName || story.authorName;
                const speakerBatch = story.videoDonorBatch || story.authorBatch;
                const isGroupLabel =
                  !speakerBatch ||
                  speakerBatch.toLowerCase() === 'szmc' ||
                  speakerName.toLowerCase().includes('students');
                const isLiked = Boolean(story.hasLiked || story.userReaction);

                return (
                  <article
                    key={story.id}
                    className="group rounded-[16px] bg-white dark:bg-[#191118] border border-[#EAECEF] dark:border-white/10 shadow-[0_2px_12px_rgba(15,10,20,0.04)] hover:shadow-[0_14px_30px_-10px_rgba(15,10,20,0.14)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
                  >
                    {/* Clickable 16:9 Thumbnail */}
                    <button
                      type="button"
                      onClick={() => onPlayStory(story)}
                      aria-label={`Play ${title}`}
                      className="relative aspect-video w-full block cursor-pointer focus:outline-none"
                    >
                      <VideoThumbnail
                        customThumbnailUrl={thumbMeta.src}
                        videoId={story.videoId}
                        title={title}
                        objectPosition={thumbMeta.objectPosition}
                        mirrorX={thumbMeta.mirrorX}
                        overlayLine1={story.overlayLine1}
                        overlayLine2={story.overlayLine2}
                        overlayAccent={story.overlayAccent}
                        showOverlayText={story.showOverlayText}
                        duration={story.videoDuration}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      {/* Centered Translucent Dark Circular Play Button */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center z-10"
                      >
                        <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/55 backdrop-blur-[2px] border border-white/25 group-hover:bg-[#B91026] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.42)] transition-all duration-200 group-hover:scale-110">
                          <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />
                        </span>
                      </span>
                    </button>

                    {/* Card Body */}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <button
                          type="button"
                          onClick={() => onPlayStory(story)}
                          className="text-left block w-full cursor-pointer"
                        >
                          <h3 className="font-jakarta text-[16px] font-bold text-[#14121B] dark:text-white leading-snug line-clamp-1 group-hover:text-[#B91026] dark:group-hover:text-[#FF8DA6] transition-colors">
                            <span>{title}</span>
                            <span className="mx-1.5 font-normal text-[#B4B8C4] dark:text-white/30">
                              |
                            </span>
                            <span className="font-bold">{seriesLabel}</span>
                          </h3>
                        </button>
                        <p className="text-[13px] text-[#5B5D69] dark:text-[#BFAEB8] mt-0.5 truncate">
                          <span className="font-semibold text-[#23202E] dark:text-[#EDE2E8]">
                            {speakerName}
                          </span>
                          {!isGroupLabel && (
                            <>
                              <span aria-hidden="true" className="mx-1.5 opacity-60">
                                •
                              </span>
                              <span className="tabular-nums">{speakerBatch}</span>
                            </>
                          )}
                        </p>
                      </div>

                      {/* Bottom Row: Views | Likes  +  Watch Now → */}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2 text-[12.5px] text-[#5B5D69] dark:text-[#BFAEB8] tabular-nums min-w-0">
                          <span className="inline-flex items-center gap-1 whitespace-nowrap">
                            <Eye className="w-3.5 h-3.5 opacity-75 shrink-0" />
                            <span>{formatCompactCount(story.viewsCount)} views</span>
                          </span>
                          <span aria-hidden="true" className="text-[#D4D7DF] dark:text-white/20">
                            |
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleLikeClick(e, story.id)}
                            aria-label={isLiked ? 'Unlike story' : 'Like story'}
                            className={`inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                              isLiked
                                ? 'text-[#B91026] dark:text-[#FF8DA6] font-semibold'
                                : 'hover:text-[#B91026] dark:hover:text-[#FF8DA6]'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isLiked
                                  ? 'fill-[#B91026] text-[#B91026] dark:fill-[#FF8DA6] dark:text-[#FF8DA6]'
                                  : 'fill-[#6D7180]/30 text-[#6D7180] dark:text-[#BFAEB8]'
                              }`}
                            />
                            <span>{formatCompactCount(story.likesCount)} likes</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={buildFacebookSharerUrl(buildStoryShareUrl(shareOrigin, story.id))}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="Share on Facebook"
                            title="Share on Facebook"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1877F2]/10 hover:bg-[#1877F2] text-[#1877F2] hover:text-white transition-colors shrink-0"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onPlayStory(story)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FCECEF] dark:bg-[#B91026]/22 text-[#B91026] dark:text-[#FF95A8] hover:bg-[#B91026] hover:text-white font-semibold text-[12.5px] px-3.5 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Watch Now</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* 6th Trailing Soft-Blush "Be a Part of Sondhani" CTA Card */}
              <div className="relative rounded-[16px] overflow-hidden border border-[#F5D3DC] dark:border-[#9E3552]/35 bg-[linear-gradient(135deg,#FDEEF1_0%,#FADDE4_52%,#FCE8EE_100%)] dark:bg-[linear-gradient(135deg,#251118_0%,#341420_55%,#231018_100%)] p-6 sm:p-7 flex flex-col justify-between min-h-[268px] shadow-[0_2px_12px_rgba(185,16,38,0.06)]">
                {/* Faint ECG heartbeat line looping into a heart at bottom-right */}
                <svg
                  viewBox="0 0 380 120"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[112px] text-[#E68A9E]/55 dark:text-[#FF8DA6]/25"
                >
                  <path
                    d="M0 98 L62 98 C98 98 118 82 146 82 C178 82 204 96 244 96 L284 96 C296 96 300 84 300 72 C300 54 278 48 278 66 C278 78 292 88 308 98 C324 88 338 78 338 66 C338 48 316 54 316 72 C316 84 322 96 336 96 L380 96"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="relative z-10 flex items-start gap-4">
                  <CtaHandsDropEmblem />
                  <div className="space-y-1.5 pt-1">
                    <h3 className="font-jakarta font-extrabold text-[22px] sm:text-[24px] leading-[1.18] tracking-[-0.02em] text-[#171219] dark:text-white">
                      Be a Part of Sondhani
                    </h3>
                    <p className="text-[13.5px] font-bold text-[#2D2026] dark:text-[#F4D9E0]">
                      Because every drop counts...
                    </p>
                    <p className="text-[13.5px] text-[#5C4951] dark:text-[#CEBAC1] leading-snug">
                      Let’s build a healthier, kinder community together.
                    </p>
                  </div>
                </div>

                <div className="relative z-10 pt-6">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('find_blood')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#B91026] hover:bg-[#9D0D20] text-white font-bold text-[14.5px] px-6 py-3 shadow-[0_10px_24px_rgba(185,16,38,0.34)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Donate Blood Today</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <ExploreAllStoriesModal
        open={exploreOpen}
        stories={publishedStories}
        onClose={() => setExploreOpen(false)}
        onPlayStory={onPlayStory}
      />

      <ShareVideoFacebookModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        onPreviewVideo={(videoId, title) => onPreviewCustomVideo?.(videoId, title)}
        onNotify={onNotify}
      />
    </div>
  );
};
