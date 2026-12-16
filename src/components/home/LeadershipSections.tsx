import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Quote, X } from 'lucide-react';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  CommitteeType,
  EXECUTIVE_COMMITTEE_MEMBERS,
  LeadershipMember,
} from '../../data/leadershipData';
import type { HomepageCopyContent } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface LeadershipCardProps {
  member: LeadershipMember;
  accentVariant: 'crimson' | 'emerald';
  index: number;
  onSelect: (member: LeadershipMember) => void;
}

export const LeadershipPortraitCard: React.FC<LeadershipCardProps> = ({
  member,
  accentVariant,
  index,
  onSelect,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member.photoUrl]);

  const showPhoto = Boolean(member.photoUrl) && !imgFailed;

  const isCrimson = accentVariant === 'crimson';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, delay: (index % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect(member)}
      className="group flex flex-col text-center rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#131922] border border-[#E7E1D8] dark:border-white/10 shadow-[0_6px_20px_-12px_rgba(24,20,18,0.12)] hover:shadow-[0_14px_32px_-12px_rgba(24,20,18,0.20)] dark:shadow-none dark:hover:border-white/20 transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E2B]"
    >
      {/* Tight Editorial Portrait Frame */}
      <div className="relative w-full aspect-[4/4.2] overflow-hidden bg-[#F3EFE8] dark:bg-[#192230]">
        {showPhoto ? (
          <img
            src={member.photoUrl}
            alt={`${member.name} — ${member.designation}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 relative select-none bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.85),rgba(239,233,224,0.92))] dark:bg-[radial-gradient(circle_at_30%_20%,rgba(33,44,61,0.9),rgba(17,24,35,0.98))]">
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-[0.07] dark:opacity-[0.09] text-[#761D32] dark:text-white"
              viewBox="0 0 240 260"
              fill="none"
            >
              <circle cx="120" cy="118" r="78" stroke="currentColor" strokeWidth="1" />
              <circle cx="120" cy="118" r="56" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
              <line x1="28" y1="226" x2="212" y2="226" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div
              className={`relative w-16 h-16 rounded-full flex items-center justify-center border ${
                isCrimson
                  ? 'bg-[#761D32]/10 border-[#761D32]/25 text-[#761D32] dark:bg-[#F4A5B5]/12 dark:border-[#F4A5B5]/30 dark:text-[#F4A5B5]'
                  : 'bg-[#0B6E41]/10 border-[#0B6E41]/25 text-[#0B6E41] dark:bg-emerald-400/12 dark:border-emerald-400/30 dark:text-emerald-300'
              }`}
            >
              <span className="font-editorial text-xl font-semibold tracking-tight">
                {member.initials}
              </span>
            </div>
            <p className="relative mt-2.5 text-[10px] font-mono tracking-[0.12em] uppercase text-[#766C63] dark:text-[#9CA7B8]">
              Sondhani SZMC
            </p>
            <p className="relative mt-0.5 text-[11px] text-[#645C54] dark:text-[#8894A7] max-w-[170px] leading-snug line-clamp-2">
              {member.officeDesk}
            </p>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        />
      </div>

      {/* Accent hairline */}
      <div
        aria-hidden="true"
        className={`h-[2.5px] w-full transition-opacity duration-200 ${
          isCrimson
            ? 'bg-gradient-to-r from-[#8E1628] via-[#DC2323] to-[#8E1628]'
            : 'bg-gradient-to-r from-[#064E2E] via-[#0B7A47] to-[#064E2E]'
        }`}
      />

      {/* Compact Centered Name, Designation & Speaks Excerpt */}
      <div className="flex-1 flex flex-col items-center justify-between px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-1.5">
        <div className="space-y-0.5">
          <h3 className="font-editorial text-[15px] sm:text-base font-semibold leading-snug tracking-tight text-[#1A2024] dark:text-[#F5F7FA] group-hover:text-[#B91C2B] dark:group-hover:text-[#F4A5B5] transition-colors">
            {member.name}
          </h3>
          <p
            className={`text-xs font-semibold tracking-wide ${
              isCrimson
                ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                : 'text-[#0B6E41] dark:text-emerald-300'
            }`}
          >
            {member.designation}
          </p>
        </div>
        <p className="text-[11px] text-[#5E6866] dark:text-[#9CA7B8] leading-snug line-clamp-2">
          {member.affiliation}
        </p>
        {member.speech && (
          <p className="pt-1.5 border-t border-[#EFEAE2] dark:border-white/10 font-editorial italic text-[11px] text-[#4D5756] dark:text-[#B7C2D0] line-clamp-2 leading-relaxed">
            &ldquo;{member.speech}&rdquo;
          </p>
        )}
      </div>
    </motion.button>
  );
};

interface LeadershipProfileModalProps {
  member: LeadershipMember | null;
  onClose: () => void;
}

export const LeadershipProfileModal: React.FC<LeadershipProfileModalProps> = ({
  member,
  onClose,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useModalScrollLock(Boolean(member));

  useEffect(() => {
    setImgFailed(false);
  }, [member?.id]);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, onClose]);

  if (!member) return null;

  const isExecutive = member.committee === 'executive';
  const showPhoto = Boolean(member.photoUrl) && !imgFailed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leadership-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#222B2A] dark:text-[#F4F6F9] hover:bg-[#F4EFE8] dark:hover:bg-[#242F42] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 bg-[#F3EFE8] dark:bg-[#18212F] aspect-[4/3] sm:aspect-auto sm:min-h-[320px] overflow-hidden">
            {showPhoto ? (
              <img
                src={member.photoUrl}
                alt={`${member.name} — ${member.designation}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                    isExecutive
                      ? 'bg-[#761D32]/10 border-[#761D32]/25 text-[#761D32] dark:text-[#F4A5B5]'
                      : 'bg-[#0B6E41]/10 border-[#0B6E41]/25 text-[#0B6E41] dark:text-emerald-300'
                  }`}
                >
                  <span className="font-editorial text-2xl font-semibold">{member.initials}</span>
                </div>
                <p className="mt-3 text-xs font-mono text-[#6E665E] dark:text-[#9CA7B8]">
                  {member.officeDesk}
                </p>
              </div>
            )}
          </div>

          <div className="sm:col-span-7 p-6 sm:p-7 space-y-4">
            <div className="space-y-1 pr-7">
              <p className="text-xs font-medium text-[#66706E] dark:text-[#9AA6B8]">
                {isExecutive ? 'Executive Committee' : 'Advisory Committee'} · {member.tenure}
              </p>
              <h3
                id="leadership-modal-title"
                className="font-editorial text-2xl font-semibold text-[#182024] dark:text-[#F6F8FB]"
              >
                {member.name}
              </h3>
              <p
                className={`text-sm font-semibold ${
                  isExecutive
                    ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                    : 'text-[#0B6E41] dark:text-emerald-300'
                }`}
              >
                {member.designation}
              </p>
              <p className="text-xs text-[#5E6866] dark:text-[#9BA6B6]">{member.affiliation}</p>
            </div>

            {member.speech && (
              <blockquote
                className={`rounded-xl p-3.5 border-l-[3px] text-sm font-editorial italic leading-relaxed ${
                  isExecutive
                    ? 'bg-[#FDF6F6] dark:bg-[#1C141A] border-[#C81E2B] text-[#2A3332] dark:text-[#E5EBF3]'
                    : 'bg-[#F2F9F5] dark:bg-[#111E19] border-[#0B6E41] text-[#2A3332] dark:text-[#E5EBF3]'
                }`}
              >
                <span className="flex items-center gap-1.5 not-italic font-sans text-[11px] font-semibold uppercase tracking-wide opacity-70 mb-1">
                  <Quote className="w-3 h-3" />
                  <span>Message from {member.designation}</span>
                </span>
                &ldquo;{member.speech}&rdquo;
              </blockquote>
            )}

            <p className="text-sm text-[#394342] dark:text-[#CDD5E0] leading-relaxed">
              {member.bio}
            </p>

            <div className="pt-2 border-t border-[#ECE6DD] dark:border-white/10 space-y-2">
              <p className="text-xs font-semibold text-[#1E2726] dark:text-[#E7ECF3]">
                Key Responsibilities
              </p>
              <ul className="space-y-1.5">
                {member.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#505B5A] dark:text-[#AEB9C8] leading-relaxed"
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        isExecutive
                          ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                          : 'text-[#0B6E41] dark:text-emerald-300'
                      }`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LeadershipSectionsProps {
  executiveMembers?: LeadershipMember[];
  advisoryMembers?: LeadershipMember[];
  homepageContent?: HomepageCopyContent;
  onSeeAllCommittee: (committee: CommitteeType) => void;
}

export const LeadershipSections: React.FC<LeadershipSectionsProps> = ({
  executiveMembers = EXECUTIVE_COMMITTEE_MEMBERS,
  advisoryMembers = ADVISORY_COMMITTEE_MEMBERS,
  homepageContent,
  onSeeAllCommittee,
}) => {
  const [selectedMember, setSelectedMember] = useState<LeadershipMember | null>(null);

  const featuredExecutive = executiveMembers.filter((m) => m.featured);
  const displayExecutive =
    featuredExecutive.length >= 4
      ? featuredExecutive.slice(0, 4)
      : [
          ...featuredExecutive,
          ...executiveMembers.filter((m) => !featuredExecutive.some((f) => f.id === m.id)),
        ].slice(0, 4);

  const featuredAdvisory = advisoryMembers.filter((m) => m.featured);
  const displayAdvisory =
    featuredAdvisory.length >= 4
      ? featuredAdvisory.slice(0, 4)
      : [
          ...featuredAdvisory,
          ...advisoryMembers.filter((m) => !featuredAdvisory.some((f) => f.id === m.id)),
        ].slice(0, 4);

  return (
    <>
      {/* 1. Executive Committee Section (Tight 4-column desktop portrait cards) */}
      <section
        aria-labelledby="executive-committee-heading"
        className="py-9 sm:py-12 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#C81E2B] dark:text-[#F4A5B5]">
              {homepageContent?.executiveEyebrow || 'Sondhani SZMC Unit Leadership'}
            </p>
            <h2
              id="executive-committee-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
            >
              {homepageContent?.executiveHeading || 'Executive Committee'}
            </h2>
            <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
              <span className="h-[3px] w-11 rounded-full bg-[#DC2323]" />
              <span className="h-[3px] w-3.5 rounded-full bg-[#086A3B]" />
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {homepageContent?.executiveSubtitle ||
                'Dedicated student leaders guiding voluntary blood donation, medical camps, and humanitarian relief across SZMC and Bogura.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {displayExecutive.map((member, idx) => (
              <LeadershipPortraitCard
                key={member.id}
                member={member}
                accentVariant="crimson"
                index={idx}
                onSelect={setSelectedMember}
              />
            ))}
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => onSeeAllCommittee('executive')}
              className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(220,35,35,0.45)] inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2323] focus-visible:ring-offset-2"
            >
              <span>See More Executive Committee</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. Advisory Committee Section (Tight 4-column desktop portrait cards) */}
      <section
        aria-labelledby="advisory-committee-heading"
        className="py-9 sm:py-12 bg-[#F6F2EB]/80 dark:bg-[#0D131C] border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#086A3B] dark:text-emerald-300">
              {homepageContent?.advisoryEyebrow || 'Faculty Patrons & Senior Mentors'}
            </p>
            <h2
              id="advisory-committee-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
            >
              {homepageContent?.advisoryHeading || 'Advisory Committee'}
            </h2>
            <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
              <span className="h-[3px] w-11 rounded-full bg-[#086A3B]" />
              <span className="h-[3px] w-3.5 rounded-full bg-[#DC2323]" />
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {homepageContent?.advisorySubtitle ||
                'Senior faculty physicians and founding alumni providing clinical ethics, transfusion oversight, and institutional stewardship.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {displayAdvisory.map((member, idx) => (
              <LeadershipPortraitCard
                key={member.id}
                member={member}
                accentVariant="emerald"
                index={idx}
                onSelect={setSelectedMember}
              />
            ))}
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => onSeeAllCommittee('advisory')}
              className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(8,106,59,0.42)] inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086A3B] focus-visible:ring-offset-2"
            >
              <span>See More Advisory Committee</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      <LeadershipProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </>
  );
};
