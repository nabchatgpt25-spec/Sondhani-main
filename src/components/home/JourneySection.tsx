import React from 'react';
import { motion } from 'motion/react';
import { Droplet, CheckCircle, Award, FileText, Heart } from 'lucide-react';
import type { HomepageCopyContent } from '../../types';

interface JourneySectionProps {
  homepageContent?: HomepageCopyContent;
  onStartJourney?: () => void;
  onExploreCommunity?: () => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Donate',
    desc: 'Respond to urgent patient calls or campus blood drives.',
    icon: Droplet,
  },
  {
    num: '02',
    title: 'Verify',
    desc: 'Coordinators confirm your donation at the SZMC desk.',
    icon: CheckCircle,
  },
  {
    num: '03',
    title: 'Achieve',
    desc: 'Unlock donor milestones as your contributions grow.',
    icon: Award,
  },
  {
    num: '04',
    title: 'Certify',
    desc: 'Receive an official QR-verifiable Certificate of Honour.',
    icon: FileText,
  },
  {
    num: '05',
    title: 'Inspire',
    desc: 'Strengthen voluntary solidarity across our medical campus.',
    icon: Heart,
  },
];

export const JourneySection: React.FC<JourneySectionProps> = ({
  homepageContent,
  onStartJourney,
  onExploreCommunity,
}) => {
  const stepIcons = [Droplet, CheckCircle, Award, FileText, Heart];
  const steps =
    homepageContent?.journeySteps && homepageContent.journeySteps.length > 0
      ? homepageContent.journeySteps.map((s, idx) => ({
          ...s,
          icon: stepIcons[idx % stepIcons.length],
        }))
      : STEPS;

  return (
    <section
      aria-labelledby="how-sondhani-works-heading"
      className="py-8 sm:py-10 lg:py-11 bg-[var(--bg-inset)]/45 border-b border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        <div className="max-w-2xl space-y-1">
          <p className="text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
            {homepageContent?.journeyEyebrow || 'How Sondhani Works'}
          </p>
          <h2
            id="how-sondhani-works-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            {homepageContent?.journeyTitle || 'One Journey. Many Lives Saved.'}
          </h2>
        </div>

        {/* Desktop Horizontal Timeline (md+) */}
        <div className="hidden md:block relative pt-1">
          <div
            aria-hidden="true"
            className="absolute top-[22px] left-[10%] right-[10%] h-px bg-[var(--border-strong)]"
          />
          <div className="grid grid-cols-5 gap-3 relative">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shadow-[var(--shadow-xs)]">
                      <Icon className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                    </div>
                  </div>

                  <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 min-h-[106px] flex flex-col justify-between shadow-[var(--shadow-xs)]">
                    <div className="space-y-1">
                      <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                        {step.num}
                      </span>
                      <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {step.title}
                      </h3>
                      <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline (< md) */}
        <div className="md:hidden relative pl-8 space-y-3">
          <div
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-[15px] w-px bg-[var(--border-strong)]"
          />
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <div className="absolute -left-8 top-3.5 w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shadow-[var(--shadow-xs)]">
                  <Icon className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                </div>
                <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 shadow-[var(--shadow-xs)] space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                      {step.num}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      —
                    </span>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {(onStartJourney || onExploreCommunity) && (
          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)]">
            <p className="font-editorial italic text-base sm:text-lg text-[var(--text-primary)]">
              &ldquo;{homepageContent?.journeyQuote || 'Every verified unit strengthens the life-saving promise of SZMC.'}&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {onStartJourney && (
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="btn-tactile min-h-[40px] px-4.5 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Begin Donor Registration
                </button>
              )}
              {onExploreCommunity && (
                <button
                  type="button"
                  onClick={onExploreCommunity}
                  className="btn-tactile min-h-[40px] px-4.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Explore Community
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
