import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CalendarClock, CheckCircle2, ChevronDown, ChevronUp, MapPin, X } from 'lucide-react';
import { ONGOING_PROJECTS, OnGoingProjectItem } from '../../data/homepageProgramsData';
import type { HomepageCopyContent } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface OnGoingProjectsSectionProps {
  projects?: OnGoingProjectItem[];
  homepageContent?: HomepageCopyContent;
  onSeeAllProjects: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectWork?: (workId: string) => void;
}

const ProjectImageFrame: React.FC<{ src: string; alt: string; category: string }> = ({
  src,
  alt,
  category,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-[#F3ECE4] to-[#E9DFD3] dark:from-[#1A2331] dark:to-[#121822]">
        <span className="font-editorial text-lg font-semibold text-[#761D32] dark:text-[#F4A5B5]">
          Sondhani SZMC
        </span>
        <span className="text-xs text-[#6B625A] dark:text-[#96A2B4] mt-1">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.075] motion-reduce:transition-none motion-reduce:transform-none"
    />
  );
};

export const OnGoingProjectsSection: React.FC<OnGoingProjectsSectionProps> = ({
  projects = ONGOING_PROJECTS,
  homepageContent,
  onSeeAllProjects,
  onNavigateTab,
  onSelectWork,
}) => {
  const [selectedProject, setSelectedProject] = useState<OnGoingProjectItem | null>(null);
  const [showAllProjects, setShowAllProjects] = useState(false);

  useModalScrollLock(Boolean(selectedProject));

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const displayProjects =
    projects.length === 6 &&
    projects.every((p) => ONGOING_PROJECTS.slice(0, 6).some((d) => d.id === p.id))
      ? [...projects, ...ONGOING_PROJECTS.slice(6)]
      : projects;

  const visibleProjects = showAllProjects ? displayProjects : displayProjects.slice(0, 4);
  const hasMoreProjects = displayProjects.length > 4;

  return (
    <section
      aria-labelledby="ongoing-projects-heading"
      className="py-9 sm:py-12 bg-[#F6F2EB]/75 dark:bg-[#0D131C] border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        {/* Centered Editorial Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#C81E2B] dark:text-[#F4A5B5]">
            {homepageContent?.projectsEyebrow || 'Active Blood & Humanitarian Initiatives'}
          </p>
          <h2
            id="ongoing-projects-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            {homepageContent?.projectsHeading || 'On-Going Projects'}
          </h2>
          <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
            <span className="h-[3px] w-11 rounded-full bg-[#DC2323]" />
            <span className="h-[3px] w-3.5 rounded-full bg-[#086A3B]" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {homepageContent?.projectsSubtitle ||
              'Active campus and district programs uniting voluntary blood dispatch with preventive healthcare, free medical camps, and humanitarian relief.'}
          </p>
        </div>

        {/* Single Row by Default (4 Cards on Desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {visibleProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.38, delay: (idx % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group relative rounded-xl will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 motion-reduce:transition-none motion-reduce:transform-none"
            >
              {/* Soft Crimson Glass Outer Glow Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[2px] rounded-[14px] bg-[linear-gradient(135deg,rgba(220,35,35,0.40),rgba(244,63,94,0.16)_48%,rgba(142,22,40,0.40))] dark:bg-[linear-gradient(135deg,rgba(244,114,138,0.45),rgba(220,35,35,0.20)_48%,rgba(159,18,57,0.48))] blur-[7px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
              />

              {/* Crisp Frosted Crimson Rim Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[1px] rounded-[13px] bg-[linear-gradient(145deg,rgba(220,35,35,0.50),rgba(255,255,255,0.65)_45%,rgba(185,28,43,0.45))] dark:bg-[linear-gradient(145deg,rgba(244,165,181,0.48),rgba(255,255,255,0.14)_45%,rgba(220,35,35,0.48))] opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
              />

              {/* Main Card Surface */}
              <div className="relative z-10 h-full flex flex-col rounded-xl overflow-hidden bg-[#FFFFFF]/95 dark:bg-[#131922]/95 backdrop-blur-md border border-[#E7E1D8] dark:border-white/10 group-hover:border-transparent shadow-[0_6px_20px_-12px_rgba(24,20,18,0.10)] group-hover:shadow-[0_18px_36px_-14px_rgba(185,28,43,0.22),0_8px_18px_-10px_rgba(24,20,18,0.14)] dark:shadow-none dark:group-hover:shadow-[0_20px_40px_-14px_rgba(220,35,35,0.30)] transition-shadow duration-300 ease-out">
                {/* Compact Media Viewport with Smooth Zoom & Subtle Glass Sheen */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
                  <ProjectImageFrame
                    src={project.imageUrl}
                    alt={project.title}
                    category={project.category}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#58101C]/28 via-transparent to-white/12 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#DC2323]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
                  />
                </div>

                <div className="flex-1 flex flex-col p-3.5 sm:p-4 space-y-2">
                  <p className="text-[11px] font-medium text-[#7A7168] dark:text-[#96A2B4] transition-colors duration-200 group-hover:text-[#B91C2B] dark:group-hover:text-[#F4A5B5] truncate">
                    {project.category}
                  </p>

                  <h3
                    title={project.title}
                    className="font-editorial text-[15px] sm:text-base font-semibold leading-snug tracking-tight text-[#1A2024] dark:text-[#F4F6FA] group-hover:text-[#9E1624] dark:group-hover:text-[#F8B9C5] transition-colors duration-200 line-clamp-2"
                  >
                    {project.title}
                  </h3>

                  <p className="text-xs text-[#576160] dark:text-[#9CA7B7] leading-relaxed line-clamp-2 flex-1">
                    {project.shortDescription}
                  </p>

                  <div className="pt-2 border-t border-[#EFEAE2] dark:border-white/10 group-hover:border-[#DC2323]/20 dark:group-hover:border-[#F4A5B5]/20 transition-colors duration-300">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="group/btn min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#C81E2B] dark:text-[#F4A5B5] bg-[#FDF2F3] hover:bg-[#DC2323] hover:text-white dark:bg-[#C81E2B]/15 dark:hover:bg-[#DC2323] dark:hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2323]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover/btn:translate-x-1 motion-reduce:transform-none" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bottom Centered See More CTA */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {hasMoreProjects && (
            <button
              type="button"
              onClick={() => setShowAllProjects((prev) => !prev)}
              className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(220,35,35,0.45)] inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2323] focus-visible:ring-offset-2"
            >
              <span>
                {showAllProjects
                  ? 'Show Less Projects'
                  : `See More Projects (+${displayProjects.length - 4})`}
              </span>
              {showAllProjects ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onSeeAllProjects}
            className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2323]"
          >
            <span>Explore Full Works</span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#DC2323]" />
          </button>
        </div>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#1F2928] dark:text-[#F4F6FA] hover:bg-[#F4EFE8] dark:hover:bg-[#253042] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
              <ProjectImageFrame
                src={selectedProject.imageUrl}
                alt={selectedProject.title}
                category={selectedProject.category}
              />
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#C81E2B] dark:text-[#F4A5B5]">
                  {selectedProject.category}
                </p>
                <h3
                  id="project-detail-title"
                  className="font-editorial text-2xl font-semibold text-[#182024] dark:text-[#F6F8FB]"
                >
                  {selectedProject.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#636C6B] dark:text-[#9AA6B8] pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {selectedProject.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    {selectedProject.cadence}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[#394342] dark:text-[#CDD5E0] leading-relaxed">
                {selectedProject.fullOverview}
              </p>

              <div className="pt-2 border-t border-[#ECE6DD] dark:border-white/10 space-y-2">
                <p className="text-xs font-semibold text-[#1E2726] dark:text-[#E7ECF3]">
                  Program Highlights
                </p>
                <ul className="space-y-1.5">
                  {selectedProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#4D5856] dark:text-[#B4BFCE]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#086A3B] dark:text-emerald-300 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#ECE6DD] dark:border-white/10">
                {onSelectWork && (
                  <button
                    type="button"
                    onClick={() => {
                      const workId = selectedProject.relatedWorkId;
                      setSelectedProject(null);
                      onSelectWork(workId);
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DFD8CE] dark:border-white/15 text-xs sm:text-sm font-semibold text-[#232D2C] dark:text-[#E6ECF5] hover:bg-[#F5F1EA] dark:hover:bg-white/5 transition-colors whitespace-nowrap"
                  >
                    View in Our Works
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const targetTab = selectedProject.actionTab;
                    setSelectedProject(null);
                    onNavigateTab(targetTab);
                  }}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>{selectedProject.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
