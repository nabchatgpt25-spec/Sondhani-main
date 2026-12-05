import React from 'react';
import { Droplet, CheckCircle, Award, FileText, Heart, ArrowRight } from 'lucide-react';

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
      title: 'DONATE',
      desc: 'Step up for SZMC hospital emergency patients or scheduled surgical cases.',
      icon: Droplet,
      accent: 'text-red-400',
      bg: 'bg-red-950/40',
      border: 'border-red-800/40',
    },
    {
      num: '02',
      title: 'VERIFY',
      desc: 'Donations are officially verified by authorized Sondhani executives.',
      icon: CheckCircle,
      accent: 'text-emerald-400',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-800/40',
    },
    {
      num: '03',
      title: 'ACHIEVE',
      desc: 'Unlock official milestones from First Drop to Sondhani Legend.',
      icon: Award,
      accent: 'text-amber-400',
      bg: 'bg-amber-950/40',
      border: 'border-amber-800/40',
    },
    {
      num: '04',
      title: 'CERTIFY',
      desc: 'Receive tamper-proof official Certificates of Honour with verifiable QR codes.',
      icon: FileText,
      accent: 'text-purple-400',
      bg: 'bg-purple-950/40',
      border: 'border-purple-800/40',
    },
    {
      num: '05',
      title: 'INSPIRE',
      desc: 'Share verified milestones with peers and build institutional donor pride.',
      icon: Heart,
      accent: 'text-rose-400',
      bg: 'bg-rose-950/40',
      border: 'border-rose-800/40',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-b from-[#080B11] to-[#0A0D15] border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/50 border border-red-800/40 text-xs font-semibold text-red-300 mb-3">
            The Donor Experience
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            The Sondhani SZMC Recognition Journey
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 mt-2">
            Every drop creates a story. Build your verified humanitarian identity, earn official badges,
            and inspire our medical campus community.
          </p>
        </div>

        {/* 5-step interactive workflow cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl bg-neutral-900/40 border border-white/10 p-5 flex flex-col justify-between hover:bg-neutral-900/80 hover:border-white/20 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-neutral-500">{step.num}</span>
                    <div className={`p-2 rounded-xl ${step.bg} ${step.border} border`}>
                      <Icon className={`w-4 h-4 ${step.accent}`} />
                    </div>
                  </div>
                  <h3 className="font-extrabold text-sm text-white tracking-wide mb-1.5">{step.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{step.desc}</p>
                </div>
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="w-4 h-4 text-neutral-600" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Motivational Banner */}
        <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-red-950/40 via-neutral-900/80 to-neutral-900 border border-red-500/20 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-base sm:text-lg font-bold text-white">
              “I am proud to be a Sondhani donor.”
            </h4>
            <p className="text-xs text-neutral-400 max-w-xl">
              Shaheed Ziaur Rahman Medical College students, doctors, and staff stand together
              around the clock so no patient in Bogura suffers from a lack of blood.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onStartJourney}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-700/30 transition-all"
            >
              Start Your Journey
            </button>
            <button
              onClick={onExploreCommunity}
              className="px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs border border-white/10 transition-all"
            >
              Explore Feed
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
