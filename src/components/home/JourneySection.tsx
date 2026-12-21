import React from 'react';
import { motion } from 'motion/react';
import { Droplet, CheckCircle, Award, FileText, Heart } from 'lucide-react';

interface JourneySectionProps {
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
  onStartJourney,
  onExploreCommunity,
}) => {
  return (
    <section
      aria-labelledby="how-sondhani-works-heading"
      className="py-16 sm:py-24 bg-[var(--bg-inset)]/45 border-b border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
            How Sondhani Works
          </p>
          <h2
            id="how-sondhani-works-heading"
            className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            One Journey. Many Lives Saved.
          </h2>
        </div>

        {/* Desktop Horizontal Timeline (md+) */}
        <div className="hidden md:block relative pt-2">
          <div
            aria-hidden="true"
            className="absolute top-[27px] left-[10%] right-[10%] h-px bg-[var(--border-strong)]"
          />
          <div className="grid grid-cols-5 gap-6 relative">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 w-11 h-11 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shadow-[var(--shadow-xs)]">
                      <Icon className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 min-h-[152px] flex flex-col justify-between shadow-[var(--shadow-xs)]">
                    <div className="space-y-2">
                      <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                        {step.num}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[var(--text-muted)] leading-relaxed">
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
        <div className="md:hidden relative pl-8 space-y-5">
          <div
            aria-hidden="true"
            className="absolute top-5 bottom-5 left-[15px] w-px bg-[var(--border-strong)]"
          />
          {STEPS.map((step, idx) => {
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
                <div className="absolute -left-8 top-4 w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] flex items-center justify-center shadow-[var(--shadow-xs)]">
                  <Icon className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                </div>
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 shadow-[var(--shadow-xs)] space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                      {step.num}
                    </span>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      —
                    </span>
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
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
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)]">
            <p className="font-editorial italic text-lg sm:text-xl text-[var(--text-primary)] pt-4">
              &ldquo;Every verified unit strengthens the life-saving promise of SZMC.&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-4">
              {onStartJourney && (
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Begin Donor Registration
                </button>
              )}
              {onExploreCommunity && (
                <button
                  type="button"
                  onClick={onExploreCommunity}
                  className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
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
