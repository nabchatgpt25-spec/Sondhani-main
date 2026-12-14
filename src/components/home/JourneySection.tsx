import React from 'react';
import { Droplet, CheckCircle, Award, FileText, Heart, ArrowRight } from 'lucide-react';
import { Button } from '../ui';

interface JourneySectionProps {
  onStartJourney: () => void;
  onExploreCommunity: () => void;
}

export const JourneySection: React.FC<JourneySectionProps> = ({
  onStartJourney,
  onExploreCommunity,
}) => {
  const steps = [
    {
      num: '01',
      title: 'Donate',
      desc: 'Step up for SZMC hospital emergency patients or scheduled surgical cases.',
      icon: Droplet,
      iconWrap: 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5]',
    },
    {
      num: '02',
      title: 'Verify',
      desc: 'Donations are officially verified by authorized Sondhani executives.',
      icon: CheckCircle,
      iconWrap: 'bg-[var(--status-success-bg)] text-[var(--accent-sage-ink)]',
    },
    {
      num: '03',
      title: 'Achieve',
      desc: 'Unlock official milestones from First Drop to Sondhani Legend.',
      icon: Award,
      iconWrap: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]',
    },
    {
      num: '04',
      title: 'Certify',
      desc: 'Receive tamper-proof official Certificates of Honour with verifiable QR codes.',
      icon: FileText,
      iconWrap: 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5]',
    },
    {
      num: '05',
      title: 'Inspire',
      desc: 'Share verified milestones with peers and build institutional donor pride.',
      icon: Heart,
      iconWrap: 'bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[var(--bg-inset)]/60 border-y border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)] dark:text-[#F4A5B5] mb-2">
            The Donor Experience
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            The Sondhani SZMC Recognition Journey
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-2.5 leading-relaxed">
            Every drop creates a story. Build your verified humanitarian identity, earn official badges,
            and inspire our medical campus community.
          </p>
        </div>

        {/* 5-step editorial workflow cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between hover:border-[var(--accent-primary)]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-xs font-mono font-bold text-[var(--text-muted)]">
                      {step.num}
                    </span>
                    <div className={`p-2 rounded-[var(--radius-card)] ${step.iconWrap}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-base text-[var(--text-primary)] mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-[var(--bg-canvas)] rounded-full p-0.5 border border-[var(--border-subtle)]">
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Institutional Banner */}
        <div className="mt-10 p-6 sm:p-8 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              &ldquo;I am proud to be a Sondhani donor.&rdquo;
            </h4>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xl">
              Shaheed Ziaur Rahman Medical College students, doctors, and staff stand together
              around the clock so no patient in Bogura suffers from a lack of blood.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Button variant="primary" size="md" onClick={onStartJourney}>
              Start Your Journey
            </Button>
            <Button variant="outline" size="md" onClick={onExploreCommunity}>
              Explore Feed
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
