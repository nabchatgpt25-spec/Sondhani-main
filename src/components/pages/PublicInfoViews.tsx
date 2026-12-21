import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  HeartHandshake,
  Droplet,
  Award,
  Check,
  Copy,
  ChevronDown,
  ArrowLeft,
  Search,
  Siren,
  Lock,
  FileText,
  AlertTriangle,
  HelpCircle,
  Target,
  Compass,
  Users,
} from 'lucide-react';
import { SiteContent, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { DEFAULT_SITE_CONTENT } from '../../data/defaultSiteContent';
import { Button, Card } from '../ui';
import { SondhaniLogo } from '../common/SondhaniLogo';

interface PublicPageShellProps {
  kicker: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const PublicPageShell: React.FC<PublicPageShellProps> = ({
  kicker,
  title,
  subtitle,
  children,
}) => (
  <article className="py-10 sm:py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 animate-fade-in">
    <header className="max-w-3xl space-y-3 border-b border-[var(--border-subtle)] pb-8">
      <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
        {kicker}
      </p>
      <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12] text-[var(--text-primary)]">
        {title}
      </h1>
      <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-relaxed">
        {subtitle}
      </p>
    </header>
    {children}
  </article>
);

export type AboutSectionKey = 'background' | 'mission' | 'committee';

interface AboutViewProps {
  siteSettings?: SiteSettings;
  siteContent?: SiteContent;
  focusSection?: AboutSectionKey | null;
  onClearFocusSection?: () => void;
  onNavigate: (tab: string) => void;
  onBecomeDonor: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  siteSettings = DEFAULT_SITE_SETTINGS,
  siteContent = DEFAULT_SITE_CONTENT,
  focusSection = null,
  onClearFocusSection,
  onNavigate,
  onBecomeDonor,
}) => {
  const [highlightedSection, setHighlightedSection] = useState<AboutSectionKey | null>(focusSection);

  useEffect(() => {
    if (!focusSection) return;
    setHighlightedSection(focusSection);
    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`about-${focusSection}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    const clearTimer = window.setTimeout(() => {
      setHighlightedSection((prev) => (prev === focusSection ? null : prev));
      onClearFocusSection?.();
    }, 3000);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusSection, onClearFocusSection]);

  const about = siteContent.about;
  const objectives = about.objectives;
  const pillarIcons = [Siren, Award, ShieldCheck];
  const pillars = about.pillars.map((p, idx) => ({
    ...p,
    icon: pillarIcons[idx % pillarIcons.length],
  }));
  const executivePreview = siteContent.executiveCommittee.slice(0, 6);

  return (
    <PublicPageShell
      kicker="Institutional Charter · Shaheed Ziaur Rahman Medical College"
      title={`About ${siteSettings.brandName}`}
      subtitle={about.pageSubtitle}
    >
      <section
        id="about-background"
        className={`scroll-mt-8 rounded-2xl transition-all ${
          highlightedSection === 'background' ? 'ring-2 ring-[var(--accent-primary)]/35 p-3 -m-3' : ''
        }`}
      >
        <div className="mb-4 flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
          <span>01</span>
          <span aria-hidden="true">·</span>
          <span>{about.backgroundHeading}</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5 max-w-2xl text-[15px] text-[var(--text-secondary)] leading-[1.75]">
          {about.backgroundParagraphs.map((para, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'first-letter:text-4xl first-letter:font-editorial first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[var(--accent-primary)]'
                  : undefined
              }
            >
              {para}
            </p>
          ))}
          {about.pullQuote && (
            <blockquote className="py-4 my-2 border-y border-[var(--border-subtle)] font-editorial italic text-xl sm:text-2xl text-[var(--text-primary)] leading-snug">
              {about.pullQuote}
            </blockquote>
          )}
          {about.closingNote && (
            <p className="text-sm text-[var(--text-muted)]">{about.closingNote}</p>
          )}
        </div>

        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <SondhaniLogo className="w-11 h-11" rounded="rounded-xl" />
            <div>
              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                Campus Operations Summary
              </p>
              <p className="font-display font-bold text-sm text-[var(--text-primary)]">
                {siteSettings.brandName} · {siteSettings.brandSubtext}
              </p>
            </div>
          </div>
          <dl className="divide-y divide-[var(--border-subtle)] text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Institution</dt>
              <dd className="font-semibold text-[var(--text-primary)] text-right">SZMC, Bogura</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Standard Deferral</dt>
              <dd className="font-mono font-semibold text-[var(--text-primary)]">90 Days</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Emergency Helpline</dt>
              <dd className="font-mono font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] tabular-nums">
                {siteSettings.helplinePhone}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Membership</dt>
              <dd className="font-semibold text-[var(--accent-sage-ink)]">Voluntary &amp; Free</dd>
            </div>
          </dl>
          <div className="pt-2 flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <Button
              variant="primary"
              fullWidth
              leftIcon={<HeartHandshake className="w-4 h-4" />}
              onClick={onBecomeDonor}
            >
              Join Donor Registry
            </Button>
            <Button
              variant="outline"
              fullWidth
              leftIcon={<Search className="w-4 h-4" />}
              onClick={() => onNavigate('find_blood')}
            >
              Browse Donor Directory
            </Button>
          </div>
        </Card>
        </div>
      </section>

      {/* 02. Mission, Vision & Objectives */}
      <section
        id="about-mission"
        className={`scroll-mt-8 space-y-5 pt-2 rounded-2xl transition-all ${
          highlightedSection === 'mission' ? 'ring-2 ring-[var(--accent-primary)]/35 p-4 -m-4' : ''
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
            <span>02</span>
            <span aria-hidden="true">·</span>
            <span>Mission, Vision &amp; Objectives</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Guided by Voluntary Service &amp; Clinical Empathy
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2.5 text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <Target className="w-5 h-5 shrink-0" />
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                {about.missionHeading}
              </h3>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {about.missionText}
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <div className="flex items-center gap-2.5 text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <Compass className="w-5 h-5 shrink-0" />
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                {about.visionHeading}
              </h3>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {about.visionText}
            </p>
          </Card>
        </div>

        <Card padding="lg" className="space-y-3.5">
          <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
            {about.objectivesHeading}
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[var(--text-secondary)]">
            {objectives.map((goal, index) => (
              <li key={`${index}-${goal}`} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-primary)] dark:text-[#F4A5B5] mt-0.5 shrink-0">
                  0{index + 1}
                </span>
                <span className="leading-relaxed">{goal}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* 03. Executive Committee */}
      <section
        id="about-committee"
        className={`scroll-mt-8 space-y-5 pt-2 rounded-2xl transition-all ${
          highlightedSection === 'committee' ? 'ring-2 ring-[var(--accent-primary)]/35 p-4 -m-4' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <span>03</span>
              <span aria-hidden="true">·</span>
              <span>Executive Committee</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Sondhani SZMC Unit Leadership &amp; Portfolios
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('leadership')}
              leftIcon={<Users className="w-4 h-4" />}
            >
              See All Committees
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('contact')}
            >
              Contact Unit Office
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {executivePreview.map((seat, idx) => (
            <Card key={seat.id} padding="md" className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                  0{idx + 1}
                </span>
                <span className="truncate">{seat.officeDesk}</span>
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                  {seat.designation}
                </h3>
                <p className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                  {seat.name}
                </p>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {seat.bio}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4 pt-2">
        <h2 className="text-[11px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
          {about.pillarsHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.num} padding="md" className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                    {item.num}
                  </span>
                  <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>
    </PublicPageShell>
  );
};

interface ContactHelpViewProps {
  siteSettings?: SiteSettings;
  siteContent?: SiteContent;
  onPostEmergency: () => void;
  onNavigate: (tab: string) => void;
  onNotify?: (msg: string) => void;
}

export const ContactHelpView: React.FC<ContactHelpViewProps> = ({
  siteSettings = DEFAULT_SITE_SETTINGS,
  siteContent = DEFAULT_SITE_CONTENT,
  onPostEmergency,
  onNavigate,
  onNotify,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const faqs = siteContent.about.faqs;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteSettings.helplinePhone);
      setCopiedPhone(true);
      onNotify?.('Emergency helpline number copied to clipboard.');
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      onNotify?.(`Helpline: ${siteSettings.helplinePhone}`);
    }
  };

  return (
    <PublicPageShell
      kicker="24/7 Campus Support · Sondhani Dispatch"
      title="Contact & Help Desk"
      subtitle={siteContent.about.contactSubtitle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="lg" className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--accent-secondary)]">
              Duty Desk Coordinates
            </span>
            <HelpCircle className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Phone className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-1" />
                <div className="min-w-0">
                  <p className="text-xs text-[var(--text-muted)]">24/7 Emergency Helpline</p>
                  <p className="font-mono font-bold text-[15px] text-[var(--text-primary)] tabular-nums break-words">
                    {siteSettings.helplinePhone}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyPhone}
                leftIcon={
                  copiedPhone ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent-sage-ink)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )
                }
              >
                {copiedPhone ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-[var(--text-muted)]">Official Desk Email</p>
                <p className="font-medium text-[var(--text-primary)] break-all">
                  {siteSettings.helplineEmail}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <MapPin className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-[var(--text-muted)]">Campus Office Location</p>
                <p className="font-medium text-[var(--text-primary)] leading-relaxed">
                  {siteSettings.helplineAddress}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <Button
              variant="crimson"
              fullWidth
              leftIcon={<Droplet className="w-4 h-4 fill-white" />}
              onClick={onPostEmergency}
            >
              Post Emergency Blood Request
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => onNavigate('blood_requests')}
            >
              View Active Blood Requests
            </Button>
          </div>
        </Card>

        <div className="lg:col-span-7 space-y-3" lang="bn">
          <h2 className="text-xs font-display font-semibold tracking-wide text-[var(--text-muted)]">
            সচরাচর জিজ্ঞাসিত প্রশ্নাবলি
          </h2>
          <div className="space-y-2.5">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <Card key={`${idx}-${item.q}`} padding="none" className="overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-inset)]/50 transition-colors"
                  >
                    <span className="font-display font-semibold text-sm sm:text-[15px] text-[var(--text-primary)]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-[13px] text-[var(--text-muted)] leading-relaxed border-t border-[var(--border-subtle)]">
                      {item.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </PublicPageShell>
  );
};

export const PrivacyPolicyView: React.FC<{ onNavigate: (tab: string) => void }> = ({
  onNavigate,
}) => (
  <PublicPageShell
    kicker="Data Protection & Donor Confidentiality"
    title="Privacy Policy"
    subtitle="How Sondhani SZMC collects, shields, and verifies campus blood donor and patient request records."
  >
    <div className="max-w-3xl space-y-6">
      {[
        {
          title: '1. Donor Directory Visibility & Contact Masking',
          body: 'Public visitors can view donor names, blood groups, SZMC batches, and hostel/area readiness unless a donor selects Private mode in Profile Settings. Personal phone numbers are never exposed publicly; contact requests are dispatched securely or masked until an authenticated donor pledges to a verified blood call.',
        },
        {
          title: '2. Private Donation Proof Documents',
          body: 'Donation slips or proof images uploaded when recording a donation are stored in private authenticated storage and streamed exclusively to the submitting donor and authorized Sondhani executive administrators for verification.',
        },
        {
          title: '3. Request Attendant Safeguards',
          body: 'Emergency request phone numbers remain masked on public boards. Full phone numbers are revealed only to the requester, Sondhani staff, and signed-in donors who actively pledge to fulfill that open request.',
        },
        {
          title: '4. Account Controls & Suspension Rights',
          body: 'Members can pause directory availability or update privacy visibility from their Donor Portal at any time. Administrative actions on donor records or accounts are logged in an internal audit trail.',
        },
      ].map((section) => (
        <section
          key={section.title}
          className="pb-6 border-b border-[var(--border-subtle)] space-y-2"
        >
          <h2 className="font-display font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5] shrink-0" />
            <span>{section.title}</span>
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-[1.7]">{section.body}</p>
        </section>
      ))}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button variant="outline" onClick={() => onNavigate('terms')}>
          Read Terms &amp; Conditions
        </Button>
        <Button variant="primary" onClick={() => onNavigate('contact')}>
          Contact Privacy Desk
        </Button>
      </div>
    </div>
  </PublicPageShell>
);

export const TermsView: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => (
  <PublicPageShell
    kicker="Institutional Rules · Voluntary Donation Charter"
    title="Terms & Conditions"
    subtitle="Standards governing voluntary donor participation, emergency request posting, and medical screening at Sondhani SZMC."
  >
    <div className="max-w-3xl space-y-6">
      <div className="p-4 rounded-[var(--radius-card)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[var(--status-warning-text)] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-[13px] text-[var(--status-warning-text)] leading-relaxed">
          <strong>Clinical Screening Notice:</strong> Software countdowns and 90-day eligibility dates are informational reminders only. Only an authorized blood bank physician or transfusion lab at SZMC Hospital can confirm medical fitness to donate.
        </p>
      </div>

      {[
        {
          title: '1. Strictly Voluntary & Non-Commercial',
          body: 'Buying, selling, or soliciting financial compensation for blood or platform donor referrals is strictly prohibited and results in permanent account suspension.',
        },
        {
          title: '2. Accurate Emergency Information',
          body: 'Patient attendants submitting blood requests must provide accurate ward details, required units, and reachable contact numbers. Unverified requests remain pending until triaged or verified.',
        },
        {
          title: '3. Donation Verification Integrity',
          body: 'Official Certificates of Honour and milestone tiers are awarded exclusively for verified donations reviewed by authorized Sondhani SZMC administrators.',
        },
        {
          title: '4. Respectful Community Conduct',
          body: 'Community stories and comments must uphold medical ethics, patient confidentiality, and collegial respect across the SZMC campus.',
        },
      ].map((section) => (
        <section
          key={section.title}
          className="pb-6 border-b border-[var(--border-subtle)] space-y-2"
        >
          <h2 className="font-display font-bold text-lg text-[var(--text-primary)] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5] shrink-0" />
            <span>{section.title}</span>
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-[1.7]">{section.body}</p>
        </section>
      ))}

      <div className="flex flex-wrap gap-3 pt-2">
        <Button variant="outline" onClick={() => onNavigate('privacy')}>
          View Privacy Policy
        </Button>
        <Button variant="primary" onClick={() => onNavigate('home')}>
          Return Home
        </Button>
      </div>
    </div>
  </PublicPageShell>
);

interface NotFoundViewProps {
  requestedPath?: string;
  onNavigate: (tab: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ requestedPath, onNavigate }) => (
  <div className="py-16 sm:py-24 max-w-xl mx-auto px-4 sm:px-6 text-center animate-fade-in">
    <Card padding="lg" className="space-y-5">
      <div className="inline-flex items-center justify-center px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5] font-mono text-xs font-bold tracking-widest uppercase">
        Error 404 · Page Not Found
      </div>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
        We couldn&apos;t locate that Sondhani page
      </h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        {requestedPath ? (
          <>
            The requested view{' '}
            <code className="px-1.5 py-0.5 rounded bg-[var(--bg-inset)] text-[var(--text-primary)] text-xs">
              {requestedPath}
            </code>{' '}
            does not exist or may have moved.
          </>
        ) : (
          'The page or donor profile link you followed is unavailable or set to private.'
        )}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
        <Button
          variant="primary"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => onNavigate('home')}
        >
          Back to Home
        </Button>
        <Button
          variant="outline"
          leftIcon={<Search className="w-4 h-4" />}
          onClick={() => onNavigate('find_blood')}
        >
          Find Donors
        </Button>
        <Button
          variant="secondary"
          leftIcon={<Siren className="w-4 h-4 text-[var(--accent-secondary)]" />}
          onClick={() => onNavigate('blood_requests')}
        >
          Blood Requests
        </Button>
      </div>
    </Card>
  </div>
);
