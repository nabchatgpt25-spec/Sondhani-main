import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Droplet,
  HeartHandshake,
  Search,
  ShieldAlert,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import {
  SONDHANI_WORKS,
  WORK_PILLARS,
  type SondhaniWorkItem,
  type WorkPillarId,
} from '../../data/sondhaniWorks';

interface OurWorksViewProps {
  initialPillar?: WorkPillarId | 'all';
  focusedWorkId?: string | null;
  onClearFocus?: () => void;
  onNavigate: (tab: string) => void;
  onOpenEmergencyModal: () => void;
}

const PILLAR_ICON_MAP: Record<WorkPillarId, React.ComponentType<{ className?: string }>> = {
  blood_emergency: Droplet,
  health_screening: Stethoscope,
  humanitarian_relief: HeartHandshake,
  campus_awareness: Users,
};

export const OurWorksView: React.FC<OurWorksViewProps> = ({
  initialPillar = 'all',
  focusedWorkId = null,
  onClearFocus,
  onNavigate,
  onOpenEmergencyModal,
}) => {
  const [activePillar, setActivePillar] = useState<WorkPillarId | 'all'>(initialPillar);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWorkIds, setExpandedWorkIds] = useState<Record<string, boolean>>({});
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
      setExpandedWorkIds((prev) => ({ ...prev, [match.id]: true }));
      setHighlightedId(match.id);

      const scrollTimer = window.setTimeout(() => {
        const el = document.getElementById(`work-card-${match.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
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

  const pillarLookup = useMemo(() => {
    const map = new Map(WORK_PILLARS.map((p) => [p.id, p]));
    return map;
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

  const toggleExpanded = (id: string) => {
    setExpandedWorkIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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

  return (
    <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-14">
      {/* Editorial Institutional Header */}
      <header className="pb-6 sm:pb-8 border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
          <span>Sondhani SZMC Unit</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">20 Core Activities &amp; Achievements</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">4 Service Pillars</span>
        </div>

        <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
          <div className="lg:col-span-8">
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-[-0.025em] text-[var(--text-primary)] [text-wrap:balance]">
              Our Works &amp; Humanitarian Commitment at{' '}
              <span className="font-editorial italic font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                SZMC Bogura
              </span>
            </h1>
            <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[var(--text-secondary)] max-w-2xl">
              From round-the-clock voluntary blood mobilization and Hepatitis B prevention to free
              medical camps and winter relief, every initiative is led by medical students dedicated
              to saving lives and serving humanity.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-b from-[#D9233D] via-[#B92F45] to-[#761D32] hover:brightness-105 text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 shadow-[0_10px_24px_-8px_rgba(185,47,69,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Need Emergency Blood</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('camps');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[42px] px-4 py-2 rounded-full bg-white/75 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>Upcoming Camps</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <section aria-label="Filter Sondhani activities" className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div
          role="tablist"
          aria-label="Service pillars"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePillar === 'all'}
            onClick={() => setActivePillar('all')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
              activePillar === 'all'
                ? 'bg-[var(--accent-primary)] text-white shadow-[0_6px_18px_-6px_rgba(118,29,50,0.45)]'
                : 'bg-white/70 hover:bg-white dark:bg-white/[0.05] dark:hover:bg-white/[0.10] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            All Works <span className="ml-1 opacity-75 font-mono tabular-nums">20</span>
          </button>

          {WORK_PILLARS.map((pillar) => {
            const count = SONDHANI_WORKS.filter((w) => w.pillarId === pillar.id).length;
            const selected = activePillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActivePillar(pillar.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  selected
                    ? 'bg-[var(--accent-primary)] text-white shadow-[0_6px_18px_-6px_rgba(118,29,50,0.45)]'
                    : 'bg-white/70 hover:bg-white dark:bg-white/[0.05] dark:hover:bg-white/[0.10] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {pillar.shortLabel}{' '}
                <span className="ml-1 opacity-75 font-mono tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-[290px] shrink-0">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any of the 20 works..."
            aria-label="Search Sondhani works"
            className="w-full min-h-[40px] pl-10 pr-9 py-2 rounded-xl bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl border border-[var(--border-subtle)] text-xs sm:text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]/50 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear works search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Active Pillar Contextual Intro */}
      {activePillar !== 'all' && (
        <div className="mt-4 pb-4 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {pillarLookup.get(activePillar)?.code}. {pillarLookup.get(activePillar)?.label}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {pillarLookup.get(activePillar)?.tagline}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
            Showing {filteredWorks.length} initiative{filteredWorks.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* 20 Works Grid */}
      {filteredWorks.length === 0 ? (
        <div className="mt-8 py-14 px-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-white/75 dark:bg-white/[0.04] backdrop-blur-xl">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            No matching activities found for “{searchQuery}”
          </p>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Try searching for blood, hepatitis, diabetes, winter, orientation, or reset filters to see all 20 works.
          </p>
          <button
            type="button"
            onClick={() => {
              setActivePillar('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredWorks.map((work) => {
            const pillar = pillarLookup.get(work.pillarId);
            const PillarIcon = PILLAR_ICON_MAP[work.pillarId];
            const isExpanded = Boolean(expandedWorkIds[work.id]);
            const isHighlighted = highlightedId === work.id;

            return (
              <article
                key={work.id}
                id={`work-card-${work.id}`}
                className={`group relative flex flex-col justify-between rounded-2xl p-5 sm:p-6 transition-all duration-200 bg-white/82 dark:bg-[#141A23]/82 backdrop-blur-xl border ${
                  isHighlighted
                    ? 'border-[var(--accent-secondary)] ring-2 ring-[var(--accent-secondary)]/25 shadow-[0_18px_40px_-14px_rgba(185,47,69,0.28)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/35 dark:hover:border-[#F4A5B5]/30 shadow-[0_4px_16px_-6px_rgba(32,42,41,0.06)] hover:shadow-[0_14px_30px_-12px_rgba(118,29,50,0.14)]'
                }`}
              >
                <div>
                  {/* Unboxed Typographic Metadata Line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                        {work.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{pillar?.shortLabel}</span>
                    </div>
                    <PillarIcon className="w-4 h-4 text-[var(--accent-primary)]/75 dark:text-[#F4A5B5]/80 shrink-0" />
                  </div>

                  {/* Title & Summary */}
                  <h2 className="mt-3 font-display font-bold text-[17px] leading-snug text-[var(--text-primary)]">
                    {work.title}
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                    {work.shortDesc}
                  </p>

                  {/* Audience & Cadence Quiet Metadata */}
                  <div className="mt-3.5 pt-3 border-t border-[var(--border-subtle)]/80 text-[12px] text-[var(--text-muted)] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{work.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{work.cadence}</span>
                  </div>

                  {/* Expandable Editorial Scope & Key Highlights */}
                  {isExpanded && (
                    <div className="mt-3.5 pt-3 border-t border-[var(--border-subtle)]/80 space-y-2.5 text-[13px] text-[var(--text-secondary)] animate-fade-in">
                      <p className="leading-relaxed">{work.scope}</p>
                      <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                        {work.highlights.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 w-1 h-1 rounded-full bg-[var(--accent-primary)] dark:bg-[#F4A5B5] shrink-0"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-5 pt-3.5 border-t border-[var(--border-subtle)]/75 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleExpanded(work.id)}
                    aria-expanded={isExpanded}
                    className="min-h-[36px] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>{isExpanded ? 'Less details' : 'Program scope'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWorkAction(work)}
                    className="min-h-[36px] text-xs font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{work.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quiet Institutional Callout Band */}
      <section className="mt-10 rounded-2xl p-6 sm:p-8 border border-[var(--border-subtle)] bg-white/75 dark:bg-[#141A23]/80 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Sondhani SZMC Unit · Voluntary Medical Student Service
          </p>
          <h3 className="mt-1.5 font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)]">
            Want to support a medical camp, winter drive, or emergency blood call?
          </h3>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Connect directly with our SZMC Unit coordinators or register as a verified voluntary
            donor to participate in upcoming campaigns.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNavigate('find_blood');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Find Blood Donors
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-white/80 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/[0.12] text-[var(--text-primary)] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Contact SZMC Unit
          </button>
        </div>
      </section>
    </div>
  );
};
