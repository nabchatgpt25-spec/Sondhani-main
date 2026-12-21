import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Ambulance,
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  ChevronUp,
  Droplet,
  GraduationCap,
  Handshake,
  Heart,
  HeartHandshake,
  HeartPulse,
  LayoutGrid,
  Search,
  Stethoscope,
  TestTube2,
  Users,
  X,
} from 'lucide-react';
import {
  SONDHANI_WORKS,
  WORK_PILLARS,
  type SondhaniWorkItem,
  type WorkPillarId,
} from '../../data/sondhaniWorks';
import type { StatsSummary } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import heroDonationPhoto from '../../assets/images/hero_szmc_donation_editorial_1797318849117.jpg';
import imgEmergencyLab from '../../assets/images/project_emergency_blood_lab_1797408656883.jpg';
import imgHepScreening from '../../assets/images/project_hepatitis_vaccination_1797408320194.jpg';
import imgHepVaxAlt from '../../assets/images/project_hepatitis_vaccination_1797408655991.jpg';
import imgWinterRelief from '../../assets/images/project_winter_blanket_relief_1797408319623.jpg';
import imgWinterReliefAlt from '../../assets/images/project_winter_blanket_relief_1797408656205.jpg';
import imgCampusGroup from '../../assets/images/community_camp_drive_1797318850995.jpg';
import imgBloodGrouping from '../../assets/images/project_blood_grouping_drive_1797408320940.jpg';
import imgVolunteerCare from '../../assets/images/community_volunteer_care_1797318850019.jpg';
import imgHealthCamp from '../../assets/images/project_free_medical_camp_1797408319723.jpg';
import imgHealthCampAlt from '../../assets/images/project_free_medical_camp_1797408657759.jpg';
import imgOrientation from '../../assets/images/event_orientation_seminar_1797408657324.jpg';
import imgDonorDay from '../../assets/images/event_voluntary_donor_day_1797408321044.jpg';
import imgCampusMedical from '../../assets/images/community_medical_campus_1797318850965.jpg';
import imgThalassemia from '../../assets/images/campaign_thalassemia_care_1797408321868.jpg';
import szmcBuildingClean from '../../assets/images/footer_szmc_building_clean.png';

interface OurWorksViewProps {
  initialPillar?: WorkPillarId | 'all';
  focusedWorkId?: string | null;
  statsSummary?: StatsSummary | null;
  onClearFocus?: () => void;
  onNavigate: (tab: string) => void;
  onOpenEmergencyModal: () => void;
}

const PILLAR_ICON_MAP: Record<WorkPillarId, React.ComponentType<{ className?: string }>> = {
  blood_emergency: Droplet,
  health_screening: Stethoscope,
  humanitarian_relief: Handshake,
  campus_awareness: GraduationCap,
};

interface ShowcaseCardMeta {
  key: string;
  title: string;
  shortDesc: string;
  photo: string;
  Icon: React.ComponentType<{ className?: string }>;
  pillarId: WorkPillarId;
  workId: string;
}

/** Exact 7 featured photo cards matching the attached Our Works screenshot */
const FEATURED_SHOWCASE_CARDS: ShowcaseCardMeta[] = [
  {
    key: 'feat-blood-emergency',
    title: 'Blood & Emergency Care',
    shortDesc: 'Emergency blood support and life-saving services.',
    photo: imgEmergencyLab,
    Icon: Droplet,
    pillarId: 'blood_emergency',
    workId: 'emergency-blood-supply-support',
  },
  {
    key: 'feat-hepatitis-screening',
    title: 'Hepatitis B & Health Screening',
    shortDesc: 'Free screening and awareness campaigns.',
    photo: imgHepScreening,
    Icon: Stethoscope,
    pillarId: 'health_screening',
    workId: 'hepatitis-b-screening-campaign',
  },
  {
    key: 'feat-humanitarian-relief',
    title: 'Humanitarian & Winter Relief',
    shortDesc: 'Warmth and support for vulnerable communities.',
    photo: imgWinterRelief,
    Icon: Handshake,
    pillarId: 'humanitarian_relief',
    workId: 'winter-clothes-distribution',
  },
  {
    key: 'feat-campus-awareness',
    title: 'Campus, Youth & Awareness',
    shortDesc: 'Building awareness among youth and students.',
    photo: imgCampusGroup,
    Icon: GraduationCap,
    pillarId: 'campus_awareness',
    workId: 'health-awareness-campaigns',
  },
  {
    key: 'feat-blood-grouping',
    title: 'Blood Group Testing',
    shortDesc: 'Free blood group testing for all.',
    photo: imgBloodGrouping,
    Icon: TestTube2,
    pillarId: 'blood_emergency',
    workId: 'blood-group-testing-campaigns',
  },
  {
    key: 'feat-safe-transfusion',
    title: 'Safe Blood Transfusion',
    shortDesc: 'Ensuring safe and proper blood transfusion.',
    photo: imgVolunteerCare,
    Icon: Ambulance,
    pillarId: 'blood_emergency',
    workId: 'safe-blood-transfusion-awareness',
  },
  {
    key: 'feat-health-camps',
    title: 'Health Camps',
    shortDesc: 'Community health camps for a healthier society.',
    photo: imgHealthCamp,
    Icon: HeartPulse,
    pillarId: 'health_screening',
    workId: 'free-medical-camps',
  },
];

const WORK_IMAGE_MAP: Record<string, string> = {
  'voluntary-blood-donation': heroDonationPhoto,
  'blood-donor-recruitment-coordination': imgDonorDay,
  'emergency-blood-supply-support': imgEmergencyLab,
  'blood-group-testing-campaigns': imgBloodGrouping,
  'safe-blood-transfusion-awareness': imgVolunteerCare,
  'hepatitis-b-screening-campaign': imgHepScreening,
  'hepatitis-b-vaccination-campaign': imgHepVaxAlt,
  'free-health-screening-programs': imgThalassemia,
  'free-medical-camps': imgHealthCamp,
  'free-medicine-distribution': imgHealthCampAlt,
  'winter-clothes-distribution': imgWinterRelief,
  'blanket-distribution-underprivileged': imgWinterReliefAlt,
  'health-awareness-campaigns': imgCampusGroup,
  'diabetes-screening-support': imgHealthCampAlt,
  'new-student-orientation-programs': imgOrientation,
  'humanitarian-community-service-activities': imgWinterReliefAlt,
  'student-volunteer-development': imgCampusMedical,
  'collaboration-with-other-sondhani-units': imgDonorDay,
  'public-health-awareness-programs': imgOrientation,
  'promotion-of-voluntary-blood-donation': imgThalassemia,
};

function getWorkImage(work: SondhaniWorkItem): string {
  return WORK_IMAGE_MAP[work.id] ?? imgCampusMedical;
}

/** Glossy 3D crimson blood drop with white heart outline for the "Join Our Mission" card */
const MissionBloodDrop: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 156"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`mission-drop-${uid}`} cx="36%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FF6B85" />
          <stop offset="28%" stopColor="#DA1937" />
          <stop offset="72%" stopColor="#940B24" />
          <stop offset="100%" stopColor="#4F0414" />
        </radialGradient>
        <linearGradient id={`mission-shine-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Subtle outer halo */}
      <path
        d="M60 10C48 40 16 73 16 105C16 130 35.8 148 60 148C84.2 148 104 130 104 105C104 73 72 40 60 10Z"
        fill={`url(#mission-drop-${uid})`}
        stroke="#FFCBD9"
        strokeWidth="2"
        strokeOpacity="0.55"
      />
      {/* Specular glossy highlight */}
      <path
        d="M42 56C30 78 27 94 31 112C33 118 39 116 41 110C44 96 47 78 52 62C54 55 46 49 42 56Z"
        fill={`url(#mission-shine-${uid})`}
      />
      {/* Crisp white heart outline centered in droplet */}
      <path
        d="M60 124C60 124 39 110.5 39 95.8C39 89.2 44.1 84 50.4 84C54.6 84 58.1 86.2 60 89.6C61.9 86.2 65.4 84 69.6 84C75.9 84 81 89.2 81 95.8C81 110.5 60 124 60 124Z"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** Full Initiative Details Modal when clicking View Details → on any card */
const WorkDetailModal: React.FC<{
  work: SondhaniWorkItem | null;
  onClose: () => void;
  onAction: (work: SondhaniWorkItem) => void;
}> = ({ work, onClose, onAction }) => {
  useModalScrollLock(Boolean(work));

  useEffect(() => {
    if (!work) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [work, onClose]);

  if (!work) return null;
  const pillar = WORK_PILLARS.find((p) => p.id === work.pillarId);
  const PillarIcon = PILLAR_ICON_MAP[work.pillarId];
  const photo = getWorkImage(work);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="work-detail-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-white dark:bg-[#1A1318] border border-[#F0D2DC] dark:border-white/15 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close initiative details"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/92 dark:bg-[#2A1B24]/92 border border-[#EBCFD9] dark:border-white/15 text-[#7A0E26] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative h-52 sm:h-60 overflow-hidden bg-[#FBE5ED]">
          <img src={photo} alt={work.title} className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3E0513]/75 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#94122D] shadow-sm">
              <PillarIcon className="w-3.5 h-3.5" />
              <span>{pillar?.shortLabel}</span>
            </span>
            <span className="inline-flex items-center rounded-full bg-[#780D25]/90 border border-white/25 px-2.5 py-1 text-[11px] font-mono font-bold text-white">
              #{work.number}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-4">
          <div>
            <h3
              id="work-detail-modal-title"
              className="font-jakarta text-2xl font-extrabold text-[#12172B] dark:text-white leading-tight"
            >
              {work.title}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#66565F] dark:text-[#BBAAB2]">
              {work.audience} &middot; {work.cadence}
            </p>
          </div>

          <p className="text-sm text-[#393038] dark:text-[#DECED5] leading-relaxed">{work.scope}</p>

          <div className="rounded-2xl bg-[#FFF5F8] dark:bg-[#24151E] border border-[#F2D5DF] dark:border-white/10 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-[#94122D] dark:text-[#F89EB4]">
              Key Highlights
            </p>
            <ul className="space-y-1.5">
              {work.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs sm:text-[13px] text-[#332A32] dark:text-[#E5D7DE]"
                >
                  <Check className="w-4 h-4 text-[#C41432] dark:text-[#F4728A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 rounded-full border border-[#EBCFD9] dark:border-white/15 text-xs font-bold text-[#493A42] dark:text-[#DECED5] hover:bg-[#FCECF1] dark:hover:bg-white/5"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAction(work);
              }}
              className="btn-tactile min-h-[40px] px-6 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] text-white text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 shadow-[0_10px_22px_-8px_rgba(128,16,42,0.58)]"
            >
              <span>{work.actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const OurWorksView: React.FC<OurWorksViewProps> = ({
  initialPillar = 'all',
  focusedWorkId = null,
  statsSummary,
  onClearFocus,
  onNavigate,
  onOpenEmergencyModal,
}) => {
  const [activePillar, setActivePillar] = useState<WorkPillarId | 'all'>(initialPillar);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllWorks, setShowAllWorks] = useState(false);
  const [selectedWork, setSelectedWork] = useState<SondhaniWorkItem | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(focusedWorkId);

  useEffect(() => {
    setActivePillar(initialPillar);
  }, [initialPillar]);

  useEffect(() => {
    if (!focusedWorkId) return;
    const match = SONDHANI_WORKS.find((item) => item.id === focusedWorkId);
    if (match) {
      setActivePillar('all');
      setSearchQuery('');
      setShowAllWorks(true);
      setHighlightedId(match.id);
      setSelectedWork(match);

      const scrollTimer = window.setTimeout(() => {
        document.getElementById('our-works-grid-anchor')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 90);

      const fadeTimer = window.setTimeout(() => {
        setHighlightedId((prev) => (prev === match.id ? null : prev));
        onClearFocus?.();
      }, 3600);

      return () => {
        window.clearTimeout(scrollTimer);
        window.clearTimeout(fadeTimer);
      };
    }
  }, [focusedWorkId, onClearFocus]);

  const pillarLookup = useMemo(() => new Map(WORK_PILLARS.map((p) => [p.id, p])), []);

  const pillarCounts = useMemo(() => {
    const counts: Record<WorkPillarId, number> = {
      blood_emergency: 0,
      health_screening: 0,
      humanitarian_relief: 0,
      campus_awareness: 0,
    };
    for (const item of SONDHANI_WORKS) {
      counts[item.pillarId] += 1;
    }
    return counts;
  }, []);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SONDHANI_WORKS.filter((item) => {
      if (activePillar !== 'all' && item.pillarId !== activePillar) return false;
      if (!q) return true;
      const pillar = pillarLookup.get(item.pillarId);
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.scope.toLowerCase().includes(q) ||
        item.audience.toLowerCase().includes(q) ||
        item.number.includes(q) ||
        Boolean(pillar?.label.toLowerCase().includes(q))
      );
    });
  }, [activePillar, pillarLookup, searchQuery]);

  const handleWorkAction = (work: SondhaniWorkItem) => {
    if (work.actionType === 'emergency') {
      onOpenEmergencyModal();
      return;
    }
    if (work.actionTarget) {
      onNavigate(work.actionTarget);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openWorkById = (workId: string) => {
    const match = SONDHANI_WORKS.find((w) => w.id === workId);
    if (match) setSelectedWork(match);
  };

  const isDefaultShowcase = activePillar === 'all' && !searchQuery.trim() && !showAllWorks;

  const stats = useMemo(
    () => [
      {
        label: 'Verified Donors',
        value:
          statsSummary?.totalDonors && statsSummary.totalDonors >= 100
            ? `${statsSummary.totalDonors.toLocaleString()}+`
            : '1,250+',
        Icon: Users,
      },
      {
        label: 'Total Donations',
        value:
          statsSummary?.totalVerifiedDonations && statsSummary.totalVerifiedDonations >= 50
            ? `${statsSummary.totalVerifiedDonations.toLocaleString()}+`
            : '850+',
        Icon: Droplet,
      },
      {
        label: 'Units Donated',
        value:
          statsSummary?.totalVerifiedDonations && statsSummary.totalVerifiedDonations >= 200
            ? `${(statsSummary.totalVerifiedDonations * 3).toLocaleString()}+`
            : '4,200+',
        Icon: HeartHandshake,
      },
      {
        label: 'Emergency Support',
        value: '24/7',
        Icon: BedDouble,
      },
    ],
    [statsSummary]
  );

  return (
    <div className="relative overflow-hidden bg-[linear-gradient(180deg,#FFFDFE_0%,#FFF7FA_42%,#FDEEF3_76%,#FAD5E2_100%)] dark:bg-[linear-gradient(180deg,#120C11_0%,#180F17_48%,#22111B_80%,#2E111E_100%)] min-h-[calc(100vh-76px)]">
      {/* FULL-BLEED HERO BANNER */}
      <section className="relative overflow-hidden pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
        {/* Right-Side Blood Donation Editorial Photo blending seamlessly into blush left */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute inset-y-0 right-0 w-[64%] lg:w-[60%] z-0"
        >
          <img
            src={heroDonationPhoto}
            alt=""
            className="w-full h-full object-cover object-center opacity-95 dark:opacity-55"
          />
          {/* Smooth left-to-right blush fade across the volunteer photo */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#FFF8FA_0%,#FFF5F8_20%,rgba(255,245,248,0.8)_38%,rgba(255,245,248,0.18)_62%,transparent_100%)] dark:bg-[linear-gradient(90deg,#140E13_0%,#140E13_20%,rgba(20,14,19,0.78)_40%,rgba(20,14,19,0.22)_66%,transparent_100%)]" />
          {/* Gentle bottom fade into filter strip */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#FFF7FA] dark:from-[#160F16] to-transparent" />
        </div>

        {/* Left soft pink decorative wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 left-0 w-[240px] sm:w-[320px] h-full z-0"
        >
          <path
            d="M0 0H260C190 70 110 100 0 210V0Z"
            fill="#F9C5D5"
            fillOpacity="0.45"
            className="dark:fill-[#5E1A2D]/35"
          />
          <path
            d="M0 160C90 190 160 220 220 320H0V160Z"
            fill="#F6B2C7"
            fillOpacity="0.32"
            className="dark:fill-[#7A2038]/25"
          />
        </svg>

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-[540px]">
            {/* Eyebrow Pill: Heart + Our Works */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FDE4EC]/95 dark:bg-[#4A1727]/85 border border-[#F2BDCD] dark:border-[#9E3552]/60 px-3.5 py-1 shadow-[0_6px_16px_-10px_rgba(164,20,46,0.25)]">
              <Heart className="w-3.5 h-3.5 fill-[#B81330] text-[#B81330] dark:fill-[#F4728A] dark:text-[#F4728A]" />
              <span className="font-jakarta text-xs font-bold text-[#7A0E26] dark:text-[#F8BAC8]">
                Our Works
              </span>
            </div>

            {/* Bold Two-Tone Headline */}
            <h1 className="mt-3.5 font-jakarta text-[34px] sm:text-[44px] lg:text-[48px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#11162B] dark:text-white">
              More Than Blood.
              <span className="block bg-gradient-to-r from-[#780A23] via-[#AC1636] to-[#8E0E2A] dark:from-[#FF8FA6] dark:via-[#F46885] dark:to-[#E24869] bg-clip-text text-transparent">
                A Legacy of Humanity.
              </span>
            </h1>

            <p className="mt-3 text-[14px] sm:text-[15.5px] font-medium text-[#2A252E] dark:text-[#DECED5] leading-relaxed max-w-[440px]">
              For over 3 decades, Sondhani has been working for a healthier, kinder and more
              compassionate society.
            </p>

            {/* Primary Crimson Pill Button */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => {
                  setActivePillar('all');
                  setSearchQuery('');
                  setShowAllWorks(true);
                  window.setTimeout(() => {
                    document
                      .getElementById('our-works-grid-anchor')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 60);
                }}
                className="btn-tactile min-h-[44px] px-6 sm:px-7 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] hover:from-[#62081D] hover:to-[#951734] text-white text-[13.5px] font-bold inline-flex items-center gap-2 shadow-[0_12px_26px_-10px_rgba(128,16,42,0.58)] transition-all"
              >
                <span>Explore All Initiatives</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER PILLS + SEARCH ROW */}
      <section
        id="our-works-grid-anchor"
        aria-label="Filter Sondhani activities"
        className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-1 scroll-mt-24"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Service pillars"
            className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activePillar === 'all'}
              onClick={() => {
                setActivePillar('all');
                setShowAllWorks(false);
              }}
              className={`min-h-[40px] px-4 rounded-full text-[12.5px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                activePillar === 'all'
                  ? 'bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] text-white shadow-[0_8px_20px_-8px_rgba(128,16,42,0.58)]'
                  : 'bg-white/95 dark:bg-[#1E141C] border border-[#F0D5DE] dark:border-white/12 text-[#242029] dark:text-[#DECED5] hover:border-[#DE95AC]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>All Works ({SONDHANI_WORKS.length})</span>
            </button>

            {WORK_PILLARS.map((pillar) => {
              const Icon = PILLAR_ICON_MAP[pillar.id];
              const isActive = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActivePillar(pillar.id);
                    setShowAllWorks(true);
                  }}
                  className={`min-h-[40px] px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] text-white shadow-[0_8px_20px_-8px_rgba(128,16,42,0.58)]'
                      : 'bg-white/95 dark:bg-[#1E141C] border border-[#F0D5DE] dark:border-white/12 text-[#242029] dark:text-[#DECED5] hover:border-[#DE95AC]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#A81634] dark:text-[#F4728A]'
                    }`}
                  />
                  <span>{pillar.shortLabel}</span>
                  <span className={isActive ? 'text-white/90' : 'text-[#5A525C] dark:text-[#AEA1AA]'}>
                    ({pillarCounts[pillar.id]})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full xl:w-[238px] shrink-0">
            <Search className="w-4 h-4 text-[#3F3640] dark:text-[#BBAAB2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any of the 20 works..."
              aria-label="Search Sondhani works"
              className="w-full min-h-[40px] pl-10 pr-8 rounded-full bg-white/95 dark:bg-[#1E141C] border border-[#F0D5DE] dark:border-white/12 text-[12.5px] text-[#1A161D] dark:text-white placeholder:text-[#6B616C] dark:placeholder:text-[#A4949D] shadow-[0_6px_18px_-12px_rgba(128,16,42,0.18)] focus:outline-none focus:border-[#B81D3B] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear works search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#7A6A72] hover:text-[#1A161D]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4-COLUMN PHOTO CARD GRID + JOIN OUR MISSION CARD */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-5 sm:mt-6 pb-8">
        <AnimatePresence mode="wait">
          {isDefaultShowcase ? (
            <motion.div
              key="default-showcase"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {FEATURED_SHOWCASE_CARDS.map((card, idx) => {
                const CardIcon = card.Icon;
                return (
                  <motion.article
                    key={card.key}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.26, delay: idx * 0.03 }}
                    onClick={() => openWorkById(card.workId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openWorkById(card.workId);
                      }
                    }}
                    className="group relative flex flex-col rounded-[20px] overflow-hidden bg-white dark:bg-[#1E141C] border border-[#F2DAE2] dark:border-white/10 shadow-[0_14px_30px_-18px_rgba(128,18,44,0.22)] hover:shadow-[0_20px_38px_-16px_rgba(140,18,48,0.3)] hover:-translate-y-1 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937]"
                  >
                    {/* Card Photo */}
                    <div className="relative h-[116px] sm:h-[122px] w-full overflow-hidden bg-[#FCE3EC]">
                      <img
                        src={card.photo}
                        alt={card.title}
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </div>

                    {/* Overlapping White Circular Icon Badge */}
                    <div className="relative z-10 -mt-7 ml-4 w-13 h-13 rounded-full bg-white dark:bg-[#2A1B24] border border-[#F5DCE4] dark:border-white/12 shadow-[0_6px_16px_-6px_rgba(128,18,44,0.26)] flex items-center justify-center">
                      <CardIcon className="w-6 h-6 text-[#C41432] dark:text-[#F4728A]" />
                    </div>

                    {/* Copy Stack */}
                    <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pt-2 pb-4">
                      <div>
                        <h2 className="font-jakarta text-[15.5px] font-bold tracking-[-0.015em] text-[#141A2C] dark:text-white group-hover:text-[#981430] dark:group-hover:text-[#F89EB4] leading-snug transition-colors">
                          {card.title}
                        </h2>
                        <p className="mt-1 text-[12.5px] leading-[1.45] text-[#4E4652] dark:text-[#C5B6BE] line-clamp-2">
                          {card.shortDesc}
                        </p>
                      </div>

                      <div className="pt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#B81430] dark:text-[#F89EB4]">
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </motion.article>
                );
              })}

              {/* 8TH SLOT: Vibrant Pink-Crimson "Join Our Mission" Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.22 }}
                className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#FDE1EA_0%,#F6A6BF_50%,#E66A8E_100%)] dark:bg-[linear-gradient(135deg,#4E1125_0%,#7C1535_55%,#A41F48_100%)] border border-[#F2B5C7] dark:border-[#C24A6D]/50 p-5 sm:p-6 flex flex-col justify-between shadow-[0_18px_36px_-18px_rgba(160,20,56,0.38)]"
              >
                {/* Soft inner translucent silk wave */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 260"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-0"
                >
                  <path
                    d="M0 210C90 150 180 230 320 120V260H0V210Z"
                    fill="#FFFFFF"
                    fillOpacity="0.28"
                  />
                  <path
                    d="M0 60C80 10 180 80 320 10V0H0V60Z"
                    fill="#FFFFFF"
                    fillOpacity="0.22"
                  />
                </svg>

                {/* Glossy 3D Crimson Blood Drop with White Heart */}
                <MissionBloodDrop className="absolute -right-5 top-1/2 -translate-y-1/2 w-[124px] sm:w-[132px] z-[1]" />

                <div className="relative z-10 max-w-[68%] space-y-2">
                  <h3 className="font-jakarta text-[22px] font-extrabold tracking-[-0.025em] text-[#5C081C] dark:text-white leading-tight">
                    Join Our Mission
                  </h3>
                  <p className="text-[12.5px] font-medium text-[#461322] dark:text-white/90 leading-[1.45]">
                    Be a part of Sondhani&apos;s journey for a healthier Bangladesh.
                  </p>
                </div>

                <div className="relative z-10 pt-4">
                  <button
                    type="button"
                    onClick={onOpenEmergencyModal}
                    className="btn-tactile min-h-[40px] px-5 rounded-full bg-gradient-to-r from-[#780C25] via-[#9E1635] to-[#B01E3F] hover:from-[#62081D] hover:to-[#951734] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 shadow-[0_10px_22px_-8px_rgba(95,8,28,0.62)] transition-all"
                  >
                    <span>Donate Blood</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          ) : filteredWorks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-[22px] border border-[#F0D2DC] dark:border-white/12 bg-white/88 dark:bg-[#1E141C] px-6 py-12 text-center"
            >
              <p className="text-base font-bold text-[#151A2B] dark:text-white">
                No matching initiatives found for &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#5A525C] dark:text-[#BBAAB2]">
                Try searching for blood, hepatitis, diabetes, winter, or reset filters to see all 20 works.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActivePillar('all');
                  setSearchQuery('');
                  setShowAllWorks(false);
                }}
                className="mt-4 min-h-[40px] px-5 rounded-full bg-gradient-to-r from-[#780C25] to-[#B01E3F] text-white text-xs font-bold"
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${activePillar}-${searchQuery}-${showAllWorks}`}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {filteredWorks.map((work) => {
                const Icon = PILLAR_ICON_MAP[work.pillarId];
                const isHighlighted = highlightedId === work.id;
                return (
                  <article
                    key={work.id}
                    id={`work-card-${work.id}`}
                    onClick={() => setSelectedWork(work)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWork(work);
                      }
                    }}
                    className={`group relative flex flex-col rounded-[20px] overflow-hidden bg-white dark:bg-[#1E141C] border transition-all duration-200 cursor-pointer hover:-translate-y-1 ${
                      isHighlighted
                        ? 'border-[#C81834] ring-2 ring-[#C81834]/30 shadow-[0_18px_36px_-14px_rgba(185,30,60,0.35)]'
                        : 'border-[#F2DAE2] dark:border-white/10 shadow-[0_12px_26px_-18px_rgba(128,18,44,0.22)] hover:shadow-[0_18px_36px_-16px_rgba(140,18,48,0.28)]'
                    }`}
                  >
                    <div className="relative h-[116px] w-full overflow-hidden bg-[#FCE3EC]">
                      <img
                        src={getWorkImage(work)}
                        alt={work.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#780C25]/88 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-white shadow-sm">
                        #{work.number}
                      </span>
                    </div>

                    <div className="relative z-10 -mt-7 ml-4 w-13 h-13 rounded-full bg-white dark:bg-[#2A1B24] border border-[#F5DCE4] dark:border-white/12 shadow-[0_6px_16px_-6px_rgba(128,18,44,0.26)] flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#C41432] dark:text-[#F4728A]" />
                    </div>

                    <div className="flex-1 flex flex-col justify-between px-4 sm:px-5 pt-2 pb-4">
                      <div>
                        <h2 className="font-jakarta text-[15px] font-bold tracking-[-0.015em] text-[#141A2C] dark:text-white group-hover:text-[#981430] dark:group-hover:text-[#F89EB4] leading-snug line-clamp-2 transition-colors">
                          {work.title}
                        </h2>
                        <p className="mt-1 text-[12px] leading-[1.45] text-[#4E4652] dark:text-[#C5B6BE] line-clamp-2">
                          {work.shortDesc}
                        </p>
                      </div>
                      <div className="pt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#B81430] dark:text-[#F89EB4]">
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Toggle to Show All 20 Works or Collapse Back to 4x2 Screenshot Grid */}
        {activePillar === 'all' && !searchQuery.trim() && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllWorks((prev) => !prev)}
              className="min-h-[40px] px-5 rounded-full border border-[#E6B8C7] dark:border-white/15 bg-white/88 dark:bg-[#1E141C] hover:bg-[#FCE8EE] dark:hover:bg-[#311A28] text-[12.5px] font-bold text-[#8E122C] dark:text-[#F8BAC8] inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <span>
                {showAllWorks ? 'Show Featured Grid' : `View All ${SONDHANI_WORKS.length} Initiatives`}
              </span>
              {showAllWorks ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </section>

      {/* BOTTOM LIVE STATS BAR + DEEP CRIMSON "Together for Life ♡" WAVE FOOTER */}
      <footer className="relative mt-4 pt-2 pb-5 sm:pb-6 overflow-hidden">
        {/* Bottom-Left SZMC Silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden sm:block absolute bottom-0 left-0 w-[26%] max-w-[320px] z-0 opacity-45 dark:opacity-15"
        >
          <img
            src={szmcBuildingClean}
            alt=""
            className="w-full h-auto object-contain object-bottom -scale-x-100 mix-blend-multiply dark:mix-blend-screen [mask-image:linear-gradient(to_right,black_45%,transparent_100%)]"
          />
        </div>

        {/* Sweeping Deep Crimson Right Corner Wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[96px] sm:h-[112px] z-[1]"
        >
          <path
            d="M0 100C240 116 560 116 860 102C1090 92 1220 26 1440 14V120H0V100Z"
            fill="#F4A5BC"
            fillOpacity="0.45"
          />
          <path
            d="M930 120C1060 95 1170 28 1440 20V120H930Z"
            fill="#8E0E2A"
          />
          <path
            d="M1010 120C1140 82 1265 44 1440 48V120H1010Z"
            fill="#B5193B"
            fillOpacity="0.58"
          />
        </svg>

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Wide Soft Rounded Stats Pill */}
          <div className="w-full lg:w-[78%] rounded-[28px] bg-white/92 dark:bg-[#1E141C]/92 border border-[#F2D5DF] dark:border-white/12 shadow-[0_16px_34px_-18px_rgba(128,18,44,0.24)] px-4 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 items-center backdrop-blur-sm">
            {stats.map((stat, idx) => {
              const StatIcon = stat.Icon;
              return (
                <div
                  key={stat.label}
                  className={`flex items-center justify-center gap-3 px-2 ${
                    idx > 0 ? 'sm:border-l sm:border-[#EED2DC] dark:sm:border-white/10' : ''
                  }`}
                >
                  <StatIcon className="w-7 h-7 sm:w-8 sm:h-8 text-[#C81834] dark:text-[#F4728A] shrink-0" />
                  <div className="leading-tight">
                    <p className="font-jakarta text-xl sm:text-[23px] font-extrabold text-[#A8122E] dark:text-[#FF98B0] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[11px] font-semibold text-[#3C3037] dark:text-[#C5B6BE]">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Script Signature on Crimson Wave */}
          <div className="hidden lg:flex items-center justify-end gap-2 pr-4 pb-1 select-none pointer-events-none">
            <p className="font-script text-[28px] xl:text-[32px] font-bold text-white drop-shadow-[0_2px_8px_rgba(60,4,18,0.45)] whitespace-nowrap">
              Together for Life
            </p>
            <Heart className="w-5 h-5 text-white shrink-0" strokeWidth={2.2} />
          </div>
        </div>
      </footer>

      {/* Initiative Detail Modal */}
      <WorkDetailModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onAction={handleWorkAction}
      />
    </div>
  );
};
