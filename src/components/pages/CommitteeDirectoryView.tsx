import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  History,
  Search,
  ShieldPlus,
  Users,
} from 'lucide-react';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  CommitteeType,
  EXECUTIVE_COMMITTEE_MEMBERS,
  LeadershipMember,
} from '../../data/leadershipData';
import { FOUNDERS_RECORDS, type FounderRecord } from '../../data/foundersData';
import { PAST_PRESIDENTS, type PastPresidentRecord } from '../../data/pastPresidentsData';
import {
  LeadershipProfileModal,
  ShowcaseLeadershipCard,
} from '../home/LeadershipSections';

interface CommitteeDirectoryViewProps {
  initialCommittee?: CommitteeType;
  executiveMembers?: LeadershipMember[];
  advisoryMembers?: LeadershipMember[];
  pastPresidents?: PastPresidentRecord[];
  foundersRecords?: FounderRecord[];
  onCommitteeChange?: (committee: CommitteeType) => void;
  onNavigate: (tab: string) => void;
}

function mapPastPresidentToMember(record: PastPresidentRecord): LeadershipMember {
  return {
    id: record.id.startsWith('past-') ? record.id : `past-${record.id}`,
    committee: 'executive',
    featured: Boolean(record.badgeLabel),
    name: record.name,
    designation: record.roleTitle || 'Past President',
    affiliation: record.batchLabel || 'MBBS Alumni · SZMC',
    tenure: record.eraLabel,
    officeDesk: record.officeDesk || 'Past Unit Leadership',
    photoUrl: record.photoUrl || '',
    initials: record.initials,
    speech: record.quote,
    bio: record.bio,
    responsibilities: record.contributions ?? [],
  };
}

function mapFounderToMember(record: FounderRecord): LeadershipMember {
  return {
    id: record.id.startsWith('founder-') ? record.id : `founder-${record.id}`,
    committee: 'advisory',
    featured: Boolean(record.featured),
    name: record.name,
    designation: record.roleTitle,
    affiliation: 'Founding Pioneer · Sondhani SZMC Unit',
    tenure: record.eraLabel,
    officeDesk: 'Founding Charter & Vision',
    photoUrl: record.photoUrl,
    initials: record.initials,
    speech: record.quote,
    bio: record.bio,
    responsibilities: record.contributions,
  };
}

function filterList(list: LeadershipMember[], query: string): LeadershipMember[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.designation.toLowerCase().includes(q) ||
      m.affiliation.toLowerCase().includes(q) ||
      m.tenure.toLowerCase().includes(q) ||
      m.officeDesk.toLowerCase().includes(q) ||
      (m.speech && m.speech.toLowerCase().includes(q))
  );
}

interface LeadershipRowSectionProps {
  id: string;
  eyebrow: string;
  eyebrowIcon: React.ReactNode;
  title: string;
  subtitle: string;
  members: LeadershipMember[];
  totalCount: number;
  rowLimit: number;
  gridClass: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelectMember: (member: LeadershipMember) => void;
  isSearching: boolean;
  getBadgeOverride?: (member: LeadershipMember) => string | undefined;
  fullPageLabel?: string;
  onOpenFullPage?: () => void;
  isHighlighted?: boolean;
}

const LeadershipRowSection: React.FC<LeadershipRowSectionProps> = ({
  id,
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  members,
  totalCount,
  rowLimit,
  gridClass,
  isExpanded,
  onToggleExpand,
  onSelectMember,
  isSearching,
  getBadgeOverride,
  fullPageLabel,
  onOpenFullPage,
  isHighlighted = false,
}) => {
  const canExpand = !isSearching && members.length > rowLimit;
  const visibleMembers =
    isSearching || isExpanded ? members : members.slice(0, rowLimit);

  return (
    <section
      id={id}
      className={`scroll-mt-24 rounded-[26px] border border-[#F2D5DF] dark:border-white/10 bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF7FA_60%,#FCEAF0_100%)] dark:bg-[linear-gradient(180deg,#1A1118_0%,#1F121B_60%,#281220_100%)] px-4 sm:px-6 lg:px-7 py-7 sm:py-8 shadow-[0_14px_34px_-18px_rgba(150,18,48,0.22)] dark:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.55)] transition-all ${
        isHighlighted ? 'ring-2 ring-[#A91032]/45' : ''
      }`}
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB5C4] dark:border-[#9E3552]/60 bg-white/90 dark:bg-[#2A1722]/90 px-3.5 py-1 text-[11.5px] font-semibold text-[#8E162B] dark:text-[#F8BAC8]">
            {eyebrowIcon}
            <span>{eyebrow}</span>
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
            <span className="tabular-nums">{totalCount}</span>
          </div>
          <h2 className="font-jakarta text-2xl sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#171822] dark:text-white leading-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#554A54] dark:text-[#C8B9C2] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>

        {onOpenFullPage && fullPageLabel && (
          <button
            type="button"
            onClick={onOpenFullPage}
            className="self-start md:self-end inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#960E2C] dark:text-[#F8BAC8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{fullPageLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Single-Row (or Inline Expanded) Card Grid matching Homepage Cards */}
      {visibleMembers.length > 0 ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${id}-${isExpanded ? 'all' : 'row'}-${members.length}`}
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={gridClass}
          >
            {visibleMembers.map((member, idx) => (
              <ShowcaseLeadershipCard
                key={member.id}
                member={member}
                index={idx}
                isCompactRow={false}
                badgeLabelOverride={getBadgeOverride?.(member)}
                onSelect={onSelectMember}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#E2B5C4] dark:border-white/15 bg-white/70 dark:bg-white/[0.03] py-8 px-4 text-center">
          <p className="text-sm font-medium text-[#5A4954] dark:text-[#C9B8C2]">
            No matching members found in {title}.
          </p>
        </div>
      )}

      {/* Centered Inline Dropdown Expand / Collapse Toggle */}
      {canExpand && (
        <div className="mt-6 sm:mt-7 flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-[180px] bg-gradient-to-r from-transparent to-[#DF8FA4]/80 dark:to-[#9E3552]/55"
          />
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => {
              onToggleExpand();
              if (isExpanded) {
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="min-h-[40px] px-6 rounded-full bg-gradient-to-r from-[#6F0C23] via-[#9D1836] to-[#B11E40] hover:from-[#5B081C] hover:to-[#951734] text-white text-[13px] font-semibold shadow-[0_10px_22px_-10px_rgba(122,15,40,0.52)] inline-flex items-center gap-2 whitespace-nowrap transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D1836] focus-visible:ring-offset-2"
          >
            <span>
              {isExpanded
                ? 'Show Less'
                : `See More (${members.length - rowLimit} more · ${members.length} total)`}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
          </button>
          <span
            aria-hidden="true"
            className="hidden sm:block h-px flex-1 max-w-[180px] bg-gradient-to-l from-transparent to-[#DF8FA4]/80 dark:to-[#9E3552]/55"
          />
        </div>
      )}
    </section>
  );
};

export const CommitteeDirectoryView: React.FC<CommitteeDirectoryViewProps> = ({
  initialCommittee = 'executive',
  executiveMembers = EXECUTIVE_COMMITTEE_MEMBERS,
  advisoryMembers = ADVISORY_COMMITTEE_MEMBERS,
  pastPresidents = PAST_PRESIDENTS,
  foundersRecords = FOUNDERS_RECORDS,
  onCommitteeChange,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<LeadershipMember | null>(null);
  const [expandedSections, setExpandedSections] = useState({
    executive: false,
    advisory: false,
    past: false,
    founders: false,
  });

  useEffect(() => {
    if (initialCommittee === 'advisory') {
      const timer = window.setTimeout(() => {
        document.getElementById('section-advisory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => window.clearTimeout(timer);
    }
  }, [initialCommittee]);

  const orderedExecutive = useMemo(() => {
    const featured = executiveMembers.filter((m) => m.featured);
    return [...featured, ...executiveMembers.filter((m) => !featured.some((f) => f.id === m.id))];
  }, [executiveMembers]);

  const orderedAdvisory = useMemo(() => {
    const featured = advisoryMembers.filter((m) => m.featured);
    return [...featured, ...advisoryMembers.filter((m) => !featured.some((f) => f.id === m.id))];
  }, [advisoryMembers]);

  const pastMembers = useMemo(
    () => pastPresidents.map(mapPastPresidentToMember),
    [pastPresidents]
  );

  const founderMembers = useMemo(
    () => foundersRecords.map(mapFounderToMember),
    [foundersRecords]
  );

  const filteredExecutive = useMemo(() => filterList(orderedExecutive, searchQuery), [orderedExecutive, searchQuery]);
  const filteredAdvisory = useMemo(() => filterList(orderedAdvisory, searchQuery), [orderedAdvisory, searchQuery]);
  const filteredPast = useMemo(() => filterList(pastMembers, searchQuery), [pastMembers, searchQuery]);
  const filteredFounders = useMemo(() => filterList(founderMembers, searchQuery), [founderMembers, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;
  const totalMatches =
    filteredExecutive.length +
    filteredAdvisory.length +
    filteredPast.length +
    filteredFounders.length;

  const toggleSection = (key: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const jumpTo = (sectionId: string, committee?: CommitteeType) => {
    if (committee) onCommitteeChange?.(committee);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative w-full overflow-x-clip bg-[linear-gradient(180deg,#FFF6F8_0%,#FFF0F4_48%,#FCE4EC_100%)] dark:bg-[linear-gradient(180deg,#120D12_0%,#161018_50%,#1F111A_100%)] pb-16 sm:pb-20 animate-fade-in">
      {/* Subtle Top Blush Hero Strip */}
      <div className="relative border-b border-[#F2D2DC] dark:border-white/10 bg-gradient-to-b from-[#FFF4F7] via-[#FFEAF0] to-[#FFF6F8] dark:from-[#1B0F17] dark:via-[#22101B] dark:to-[#120D12] pt-7 sm:pt-9 pb-7 sm:pb-9">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#6B4A58] dark:text-[#CCB6C1] hover:text-[#960E2C] dark:hover:text-[#F8BAC8] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[38px] px-4 py-1.5 rounded-full border border-[#E6B8C7] dark:border-white/15 bg-white/90 dark:bg-white/10 hover:bg-[#FCE8EE] dark:hover:bg-white/15 text-xs sm:text-sm font-semibold text-[#8E162B] dark:text-[#F8BAC8] inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contact Unit Office</span>
            </button>
          </div>

          {/* Centered Title */}
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAB5C4] dark:border-[#9E3552]/60 bg-white/90 dark:bg-[#24161E]/90 px-4 py-1 text-[12px] font-semibold text-[#8E162B] dark:text-[#F8BAC8] shadow-sm">
              <Users className="w-3.5 h-3.5" />
              <span>Sondhani SZMC Unit · Complete Leadership</span>
            </span>
            <h1 className="font-jakarta text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.025em] text-[#171822] dark:text-white leading-[1.1] [text-wrap:balance]">
              Executive, Advisory,{' '}
              <span className="bg-gradient-to-r from-[#720B23] via-[#A91638] to-[#870D2A] dark:from-[#FF8FA6] dark:to-[#E24869] bg-clip-text text-transparent">
                Past Leadership &amp; Founders
              </span>
            </h1>
            <p className="text-sm sm:text-[15px] text-[#554652] dark:text-[#CEC0C8] leading-relaxed">
              Every generation of leadership on one page. Browse each row directly or tap{' '}
              <strong>See More</strong> underneath any section to expand all members inline.
            </p>
          </div>

          {/* Quick Jump Pills + Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pt-2">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <button
                type="button"
                onClick={() => jumpTo('section-executive', 'executive')}
                className="min-h-[38px] px-4 rounded-full bg-gradient-to-r from-[#6F0C23] via-[#9D1836] to-[#B11E40] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Executive ({filteredExecutive.length})</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo('section-advisory', 'advisory')}
                className="min-h-[38px] px-4 rounded-full bg-white/95 dark:bg-white/10 border border-[#E6B8C7] dark:border-white/15 text-[#7A1028] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-white/15 text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShieldPlus className="w-3.5 h-3.5" />
                <span>Advisory ({filteredAdvisory.length})</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo('section-past')}
                className="min-h-[38px] px-4 rounded-full bg-white/95 dark:bg-white/10 border border-[#E6B8C7] dark:border-white/15 text-[#7A1028] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-white/15 text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5" />
                <span>Past Leadership ({filteredPast.length})</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo('section-founders')}
                className="min-h-[38px] px-4 rounded-full bg-white/95 dark:bg-white/10 border border-[#E6B8C7] dark:border-white/15 text-[#7A1028] dark:text-[#F8BAC8] hover:bg-[#FCE8EE] dark:hover:bg-white/15 text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Our Founders ({filteredFounders.length})</span>
              </button>
            </div>

            <label className="relative w-full lg:w-[290px] shrink-0">
              <Search className="w-4 h-4 text-[#8E5D6D] dark:text-[#BFA4B2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all committees..."
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-full bg-white/95 dark:bg-[#1E141B] border border-[#E6B8C7] dark:border-white/15 text-sm text-[#1E1824] dark:text-white placeholder:text-[#8E6C7A] dark:placeholder:text-[#A48B98] focus:outline-none focus:ring-2 focus:ring-[#A91032]/30"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Stacked All-In-One Single-Row Sections */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-8 sm:space-y-10">
        {isSearching && totalMatches === 0 && (
          <div className="rounded-2xl border border-[#EAC5D2] dark:border-white/15 bg-white/90 dark:bg-[#1A1118] p-10 text-center space-y-2">
            <p className="font-jakarta font-bold text-base text-[#1B1726] dark:text-white">
              No leadership members matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-[#6B5460] dark:text-[#C5B1BC]">
              Try searching by name, designation, era (e.g., 1992), or advisor role.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-2 inline-flex items-center px-5 py-2 rounded-full bg-[#9D1836] text-white text-xs font-semibold hover:brightness-105 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* 1. Executive Committee (8 cards per row on desktop, expands inline to all 28-35) */}
        <LeadershipRowSection
          id="section-executive"
          eyebrow="Executive Committee"
          eyebrowIcon={<Users className="w-3.5 h-3.5" />}
          title="Executive Committee"
          subtitle="Current elected student leadership coordinating 24/7 voluntary blood response, campus camps, and humanitarian relief."
          members={filteredExecutive}
          totalCount={executiveMembers.length}
          rowLimit={8}
          gridClass="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 sm:gap-3"
          isExpanded={expandedSections.executive}
          onToggleExpand={() => toggleSection('executive')}
          onSelectMember={setSelectedMember}
          isSearching={isSearching}
          isHighlighted={initialCommittee === 'executive' && !isSearching}
        />

        {/* 2. Advisory Committee (6 cards per row on desktop, expands inline if > 6) */}
        <LeadershipRowSection
          id="section-advisory"
          eyebrow="Advisory Committee"
          eyebrowIcon={<ShieldPlus className="w-3.5 h-3.5" />}
          title="Advisory Committee"
          subtitle="Distinguished faculty patrons, transfusion medicine specialists, and senior mentors guiding Sondhani SZMC Unit."
          members={filteredAdvisory}
          totalCount={advisoryMembers.length}
          rowLimit={6}
          gridClass="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3"
          isExpanded={expandedSections.advisory}
          onToggleExpand={() => toggleSection('advisory')}
          onSelectMember={setSelectedMember}
          isSearching={isSearching}
          isHighlighted={initialCommittee === 'advisory' && !isSearching}
        />

        {/* 3. Past Leadership (7 cards per row on desktop, expands inline to all 14+) */}
        <LeadershipRowSection
          id="section-past"
          eyebrow="Past Leadership"
          eyebrowIcon={<History className="w-3.5 h-3.5" />}
          title="Past Leadership"
          subtitle="Honoring former presidents and leaders whose dedication shaped Sondhani SZMC across every generation since 1992."
          members={filteredPast}
          totalCount={pastMembers.length}
          rowLimit={7}
          gridClass="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5 sm:gap-3"
          isExpanded={expandedSections.past}
          onToggleExpand={() => toggleSection('past')}
          onSelectMember={setSelectedMember}
          isSearching={isSearching}
          getBadgeOverride={(m) => m.tenure}
          fullPageLabel="Open Past Presidents Archive"
          onOpenFullPage={() => onNavigate('past_leadership')}
        />

        {/* 4. Our Founders (5 cards in one row on desktop, expands inline if > 5) */}
        <LeadershipRowSection
          id="section-founders"
          eyebrow="Our Founders"
          eyebrowIcon={<Award className="w-3.5 h-3.5" />}
          title="Our Founders"
          subtitle="The visionary pioneers who laid the foundation of Sondhani in 1992 — a lasting movement of humanity and voluntary service."
          members={filteredFounders}
          totalCount={founderMembers.length}
          rowLimit={5}
          gridClass="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5"
          isExpanded={expandedSections.founders}
          onToggleExpand={() => toggleSection('founders')}
          onSelectMember={setSelectedMember}
          isSearching={isSearching}
          getBadgeOverride={() => 'Founder · 1992'}
          fullPageLabel="Open Founders Tribute Page"
          onOpenFullPage={() => onNavigate('founders')}
        />
      </div>

      <LeadershipProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
};
