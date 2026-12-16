import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, Users } from 'lucide-react';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  CommitteeType,
  EXECUTIVE_COMMITTEE_MEMBERS,
  LeadershipMember,
} from '../../data/leadershipData';
import { LeadershipPortraitCard, LeadershipProfileModal } from '../home/LeadershipSections';

interface CommitteeDirectoryViewProps {
  initialCommittee?: CommitteeType;
  executiveMembers?: LeadershipMember[];
  advisoryMembers?: LeadershipMember[];
  onCommitteeChange?: (committee: CommitteeType) => void;
  onNavigate: (tab: string) => void;
}

export const CommitteeDirectoryView: React.FC<CommitteeDirectoryViewProps> = ({
  initialCommittee = 'executive',
  executiveMembers = EXECUTIVE_COMMITTEE_MEMBERS,
  advisoryMembers = ADVISORY_COMMITTEE_MEMBERS,
  onCommitteeChange,
  onNavigate,
}) => {
  const [activeCommittee, setActiveCommittee] = useState<CommitteeType>(initialCommittee);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<LeadershipMember | null>(null);

  useEffect(() => {
    setActiveCommittee(initialCommittee);
  }, [initialCommittee]);

  const handleSwitchCommittee = (committee: CommitteeType) => {
    setActiveCommittee(committee);
    setSearchQuery('');
    onCommitteeChange?.(committee);
  };

  const sourceList =
    activeCommittee === 'executive' ? executiveMembers : advisoryMembers;

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sourceList;
    return sourceList.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.affiliation.toLowerCase().includes(q) ||
        m.officeDesk.toLowerCase().includes(q) ||
        (m.speech && m.speech.toLowerCase().includes(q))
    );
  }, [searchQuery, sourceList]);

  const isExecutive = activeCommittee === 'executive';

  return (
    <div className="py-10 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb / Return */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
        >
          <Users className="w-4 h-4 text-[#C81E2B] dark:text-[#F4A5B5]" />
          <span>Contact Unit Office</span>
        </button>
      </div>

      {/* Centered Surovi-Style Institutional Header */}
      <header className="text-center max-w-3xl mx-auto space-y-3 pb-6 border-b border-[var(--border-subtle)]">
        <p
          className={`text-xs font-medium tracking-wide ${
            isExecutive
              ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
              : 'text-[#086A3B] dark:text-emerald-300'
          }`}
        >
          Sondhani SZMC Unit · Shaheed Ziaur Rahman Medical College, Bogura
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.12] text-[var(--text-primary)] [text-wrap:balance]">
          {isExecutive ? 'Executive Committee' : 'Advisory Committee'}
        </h1>
        <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
          <span
            className={`h-[3px] w-14 rounded-full ${
              isExecutive ? 'bg-[#DC2323]' : 'bg-[#086A3B]'
            }`}
          />
          <span
            className={`h-[3px] w-4 rounded-full ${
              isExecutive ? 'bg-[#086A3B]' : 'bg-[#DC2323]'
            }`}
          />
        </div>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          {isExecutive
            ? 'Full elected student leadership roster overseeing 24/7 voluntary blood coordination, preventive screening campaigns, and humanitarian relief.'
            : 'Distinguished faculty patrons, transfusion medicine specialists, and founding alumni advising Sondhani SZMC Unit.'}
        </p>
      </header>

      {/* Interactive Segmented Committee Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Committee directory filter"
          className="inline-flex items-center p-1 rounded-xl bg-[#EFECE5] dark:bg-[#151C27] border border-[var(--border-subtle)] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isExecutive}
            onClick={() => handleSwitchCommittee('executive')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
              isExecutive
                ? 'bg-[#DC2323] text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Executive Committee ({EXECUTIVE_COMMITTEE_MEMBERS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isExecutive}
            onClick={() => handleSwitchCommittee('advisory')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
              !isExecutive
                ? 'bg-[#086A3B] text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Advisory Committee ({ADVISORY_COMMITTEE_MEMBERS.length})
          </button>
        </div>

        <label className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or designation..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#DC2323]/35"
          />
        </label>
      </div>

      {/* 3-Column Portrait Grid */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredMembers.map((member, idx) => (
            <LeadershipPortraitCard
              key={member.id}
              member={member}
              accentVariant={isExecutive ? 'crimson' : 'emerald'}
              index={idx}
              onSelect={setSelectedMember}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-2">
          <p className="font-display font-semibold text-base text-[var(--text-primary)]">
            No committee members matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Try searching by designation such as Chairperson, Advisor, or Secretary.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold text-[#C81E2B] dark:text-[#F4A5B5] hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      <LeadershipProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
};
