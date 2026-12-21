import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronRight,
  Droplet,
  Handshake,
  Heart,
  HelpCircle,
  Instagram,
  LayoutGrid,
  Linkedin,
  Mail,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Youtube,
} from 'lucide-react';
import { SiteSettings } from '../../types';
import type { FooterColumn } from '../../types/studio';
import { sanitizeSafeUrl } from '../../utils/studioSecurity';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import footerMissionDrop from '../../assets/images/footer_mission_drop.png';
import footerSzmcBuilding from '../../assets/images/footer_szmc_building_clean.png';
import footerSondhaniBrand from '../../assets/images/footer_sondhani_brand.png';
import footerBottomDropLeft from '../../assets/images/footer_bottom_drop_left.png';
import footerBottomDropRight from '../../assets/images/footer_bottom_drop_right.png';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert?: () => void;
  onOpenQuickJump?: () => void;
  siteSettings?: SiteSettings;
  unitName?: string;
  customFooterColumns?: FooterColumn[];
}

const FacebookGlyph: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V10H7.6v3h2.7v8h3.2Z" />
  </svg>
);

export const Footer: React.FC<FooterProps> = ({
  setCurrentTab,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  siteSettings = DEFAULT_SITE_SETTINGS,
  customFooterColumns,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const hotlineDisplay =
    siteSettings.helplinePhone?.trim() || '01712-345678';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  const quickLinks: Array<{ label: string; tab: string; action?: () => void }> = [
    { label: 'Home', tab: 'home' },
    { label: 'Find Blood', tab: 'find_blood' },
    { label: 'Donate Blood', tab: 'camps' },
    { label: 'Blood Requests', tab: 'blood_requests' },
    { label: 'Our Works', tab: 'our_works' },
    { label: 'Events & News', tab: 'events_news' },
    { label: 'Notice Board', tab: 'home' },
    { label: 'About Sondhani', tab: 'about' },
  ];

  const initiatives: Array<{ label: string; tab: string; icon: React.ReactNode }> = [
    { label: 'Blood Donation Camp', tab: 'camps', icon: <Droplet className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
    { label: 'Humanitarian Campaigns', tab: 'our_works', icon: <Users className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
    { label: 'Community Outreach', tab: 'community', icon: <Heart className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
    { label: 'Health Awareness', tab: 'events_news', icon: <Trophy className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
    { label: 'Educational Programs', tab: 'our_works', icon: <BookOpen className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
    { label: 'Volunteer Network', tab: 'leadership', icon: <Handshake className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={1.9} /> },
  ];

  const usefulLinks: Array<{ label: string; action: () => void }> = [
    { label: 'FAQ', action: () => setCurrentTab('about') },
    { label: 'Privacy Policy', action: () => setCurrentTab('about') },
    { label: 'Terms & Conditions', action: () => setCurrentTab('about') },
    { label: 'Contact Us', action: () => setCurrentTab('contact') },
    {
      label: 'Sitemap',
      action: () => (onOpenQuickJump ? onOpenQuickJump() : setCurrentTab('home')),
    },
    {
      label: 'Help & Support',
      action: () =>
        onOpenVerifyCert ? onOpenVerifyCert() : setCurrentTab('contact'),
    },
  ];

  return (
    <footer className="relative w-full overflow-hidden bg-[#FDF5F8] text-[#1E293B] pt-8 sm:pt-10">
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Mission CTA Banner Card (exact screenshot layout & artwork) */}
        <div
          className="relative rounded-[24px] overflow-hidden border border-[#F6D7E1] px-5 sm:px-10 py-6 sm:py-8 min-h-[146px] sm:min-h-[168px] flex flex-col lg:flex-row items-center justify-between gap-5"
          style={{
            background:
              'linear-gradient(100deg, #FDEAF0 0%, #FDF2F6 44%, #FBE0E9 100%)',
            boxShadow: '0 18px 36px -22px rgba(159,18,57,0.22)',
          }}
        >
          {/* Soft blush wave arcs inside banner */}
          <svg
            viewBox="0 0 1400 180"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <path
              d="M0 10 C190 75, 320 155, 620 180 L0 180 Z"
              fill="#FBCAD8"
              fillOpacity="0.34"
            />
            <path
              d="M520 0 C740 15, 980 85, 1400 0 L1400 180 L520 180 Z"
              fill="#FBD3DF"
              fillOpacity="0.22"
            />
          </svg>

          {/* Left exact glossy blood drop & curved ribbon */}
          <img
            src={footerMissionDrop}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden sm:block absolute left-3 md:left-6 bottom-0 h-[88%] md:h-[96%] w-auto object-contain z-10"
          />

          {/* Right exact faded SZMC building illustration */}
          <img
            src={footerSzmcBuilding}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute right-0 bottom-0 h-[96%] w-auto object-contain object-right-bottom z-0 opacity-95"
          />

          {/* Center Copy */}
          <div className="relative z-20 text-center lg:text-left sm:pl-44 md:pl-52 lg:pl-56">
            <h2 className="font-inter font-extrabold text-[clamp(1.6rem,2.7vw,2.55rem)] leading-[1.12] tracking-[-0.025em]">
              <span className="text-[#121826]">Be a Part of </span>
              <span className="text-[#C8102E]">Our Mission</span>
            </h2>
            <p className="font-inter text-[13.5px] sm:text-[15.5px] text-[#1E293B] mt-1.5">
              Together, we can save more lives and build a healthier community.
            </p>
          </div>

          {/* Right Pill CTA */}
          <div className="relative z-20 lg:mr-[14%] xl:mr-[17%] shrink-0">
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-white font-inter text-[15px] font-bold cursor-pointer transition-transform hover:scale-[1.02] shadow-[0_14px_26px_-10px_rgba(162,11,39,0.68)] whitespace-nowrap"
              style={{
                background: 'linear-gradient(180deg, #C8102E 0%, #8E0922 100%)',
              }}
            >
              <Droplet className="w-4 h-4 fill-white text-white shrink-0" />
              <span>Donate Blood</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.3} />
            </button>
          </div>
        </div>

        {/* 2. Main 5-Column Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-0 pt-9 pb-10 items-start">
          {/* Col 1: Brand + Socials + Hotline */}
          <div className="lg:col-span-3 lg:pr-7 lg:border-r lg:border-[#ECD8DF] space-y-4">
            <button
              type="button"
              onClick={() => setCurrentTab('home')}
              className="block cursor-pointer text-left"
              aria-label="Sondhani home"
            >
              <img
                src={footerSondhaniBrand}
                alt="Sondhani Blood Donation Network — Together for Life"
                className="w-[235px] sm:w-[260px] h-auto block"
              />
            </button>

            <p className="font-inter text-[13px] leading-[1.6] text-[#1E293B] max-w-[270px]">
              A voluntary blood donation initiative by SZMC Unit, Bogura, dedicated to connecting donors with those in need.
            </p>

            {/* 5 Circular Dark Social Icons */}
            <div className="flex items-center gap-2.5 pt-0.5">
              {[
                { label: 'Facebook', icon: <FacebookGlyph className="w-4 h-4" />, tab: 'community' },
                { label: 'YouTube', icon: <Youtube className="w-4 h-4" />, tab: 'donor_stories' },
                { label: 'Instagram', icon: <Instagram className="w-3.5 h-3.5" />, tab: 'community' },
                { label: 'LinkedIn', icon: <Linkedin className="w-3.5 h-3.5" />, tab: 'community' },
                { label: 'Community Videos', icon: <Play className="w-3.5 h-3.5 fill-current" />, tab: 'donor_stories' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setCurrentTab(s.tab)}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full bg-[#3E4552] hover:bg-[#C8102E] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {s.icon}
                </button>
              ))}
            </div>

            {/* 24/7 Emergency Hotline Card */}
            <a
              href={`tel:${hotlineDisplay.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-3.5 px-5 py-3 rounded-[18px] bg-[#FDECF1] border border-[#F8D7E2] hover:border-[#F0B4C7] transition-colors max-w-full"
              style={{
                boxShadow: '0 8px 18px -14px rgba(190,18,60,0.28)',
              }}
            >
              <Phone className="w-7 h-7 text-[#DC1435] fill-[#DC1435] shrink-0 -rotate-12" />
              <div className="min-w-0 leading-tight">
                <p className="font-inter text-[11px] font-semibold text-[#1E293B] whitespace-nowrap">
                  24/7 Emergency Hotline
                </p>
                <p className="font-inter font-extrabold text-[18px] tracking-tight text-[#DC1435] tabular-nums whitespace-nowrap mt-0.5">
                  {hotlineDisplay}
                </p>
              </div>
            </a>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 lg:px-6 lg:border-r lg:border-[#ECD8DF] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#ECD8DF]">
              <LayoutGrid className="w-4 h-4 text-[#C8102E] fill-[#C8102E] shrink-0" />
              <h3 className="font-inter font-extrabold text-[15px] text-[#0F172A] whitespace-nowrap">
                Quick Links
              </h3>
            </div>
            <ul className="space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => (item.action ? item.action() : setCurrentTab(item.tab))}
                    className="w-full flex items-center justify-between gap-2 font-inter text-[13px] font-medium text-[#1E293B] hover:text-[#C8102E] transition-colors cursor-pointer text-left"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Our Initiatives */}
          <div className="lg:col-span-2 lg:px-6 lg:border-r lg:border-[#ECD8DF] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#ECD8DF]">
              <span className="w-5 h-5 rounded-full bg-[#C8102E] flex items-center justify-center shrink-0">
                <Heart className="w-3 h-3 text-white fill-white" />
              </span>
              <h3 className="font-inter font-extrabold text-[15px] text-[#0F172A] whitespace-nowrap">
                Our Initiatives
              </h3>
            </div>
            <ul className="space-y-3">
              {initiatives.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => setCurrentTab(item.tab)}
                    className="flex items-center gap-2.5 font-inter text-[13px] font-medium text-[#1E293B] hover:text-[#C8102E] transition-colors cursor-pointer text-left"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Useful Info */}
          <div className="lg:col-span-2 lg:px-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#ECD8DF]">
              <HelpCircle className="w-4 h-4 text-[#C8102E] shrink-0" strokeWidth={2.3} />
              <h3 className="font-inter font-extrabold text-[15px] text-[#0F172A] whitespace-nowrap">
                Useful Info
              </h3>
            </div>
            <ul className="space-y-2.5">
              {usefulLinks.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={item.action}
                    className="font-inter text-[13px] font-medium text-[#1E293B] hover:text-[#C8102E] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              {customFooterColumns && customFooterColumns.length > 0 && customFooterColumns[0].links.slice(0, 2).map((link) => (
                <li key={link.id}>
                  {link.targetType === 'external_url' ? (
                    <a
                      href={sanitizeSafeUrl(link.targetValue)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-inter text-[13px] font-medium text-[#1E293B] hover:text-[#C8102E] transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentTab(
                          link.targetType === 'custom_page'
                            ? `page:${link.targetValue}`
                            : link.targetValue
                        )
                      }
                      className="font-inter text-[13px] font-medium text-[#1E293B] hover:text-[#C8102E] transition-colors cursor-pointer text-left"
                    >
                      {link.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 5: Stay Connected Card */}
          <div className="lg:col-span-3 lg:pl-4">
            <div className="rounded-[22px] bg-[#FCE8EE] border border-[#F5D2DC] px-6 py-6 text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#FAD5DF] flex items-center justify-center">
                <Mail className="w-5 h-5 text-[#C8102E] fill-[#C8102E]" strokeWidth={1.6} />
              </div>

              <div>
                <h3 className="font-inter font-extrabold text-[19px] tracking-[-0.02em] text-[#0F172A]">
                  Stay Connected
                </h3>
                <p className="font-inter text-[12px] leading-[1.45] text-[#334155] mt-1">
                  Get the latest updates on campaigns, events and blood requests.
                </p>
              </div>

              <form onSubmit={handleSubscribe} className="pt-1">
                <div className="flex items-stretch rounded-full bg-white border border-[#EED3DC] overflow-hidden shadow-[0_6px_14px_-10px_rgba(15,23,42,0.18)]">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribed) setSubscribed(false);
                    }}
                    placeholder="Enter your email address"
                    aria-label="Email address for updates"
                    className="flex-1 min-w-0 bg-transparent px-4 py-2.5 font-inter text-[12px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="w-11 shrink-0 bg-[#C8102E] hover:bg-[#A60D26] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4 -ml-0.5" strokeWidth={2.2} />
                  </button>
                </div>
                {subscribed && (
                  <p className="font-inter text-[11px] font-medium text-[#15803D] mt-1.5">
                    Subscribed for Sondhani updates.
                  </p>
                )}
              </form>

              <div className="flex items-center justify-center gap-1.5 font-inter text-[11px] font-medium text-[#334155] pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                <span>Your data is safe with us</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Layered Crimson Wave Bar with Exact Floating Drops */}
      <div className="relative w-full pt-10">
        {/* Floating glossy blood drops peeking over the wave edge */}
        <img
          src={footerBottomDropLeft}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none hidden sm:block absolute left-0 bottom-[26px] w-[42px] md:w-[54px] h-auto z-20"
        />
        <img
          src={footerBottomDropRight}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none hidden sm:block absolute right-1 bottom-[22px] w-[62px] md:w-[78px] h-auto z-20"
        />

        {/* Layered Blush + Deep Crimson Wave SVG */}
        <svg
          viewBox="0 0 1536 120"
          preserveAspectRatio="none"
          className="pointer-events-none block w-full h-[54px] sm:h-[68px]"
          aria-hidden="true"
        >
          <path
            d="M0 44 C240 82, 520 74, 780 42 C1060 8, 1320 12, 1536 52 L1536 120 L0 120 Z"
            fill="#F9CFD9"
          />
          <path
            d="M0 58 C270 100, 560 84, 830 56 C1110 28, 1330 22, 1536 62 L1536 120 L0 120 Z"
            fill="#A31130"
          />
          <path
            d="M0 78 C280 56, 620 62, 920 82 C1190 98, 1390 88, 1536 74 L1536 120 L0 120 Z"
            fill="#650A22"
          />
        </svg>

        {/* Bottom Copyright & Location Strip */}
        <div
          className="relative z-10 text-white"
          style={{
            background: 'linear-gradient(180deg, #650A22 0%, #58071D 100%)',
          }}
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-5 pt-1 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Left Institution */}
            <div className="flex items-center gap-3 md:pr-6 md:border-r md:border-white/25">
              <Building2 className="w-7 h-7 text-white shrink-0" strokeWidth={1.7} />
              <div className="leading-snug text-left">
                <p className="font-inter font-bold text-[13px] text-white">
                  Sondhani | SZMC Unit, Bogura
                </p>
                <p className="font-inter text-[11.5px] text-white/85">
                  Shaheed Ziaur Rahman Medical College, Bogura
                </p>
              </div>
            </div>

            {/* Center Tagline */}
            <div className="flex items-center gap-2 md:px-6 md:border-r md:border-white/25">
              <Heart className="w-5 h-5 text-white shrink-0" strokeWidth={2} />
              <span className="font-serif italic font-semibold text-[18px] tracking-tight text-white whitespace-nowrap">
                Donate Blood. Save Lives.
              </span>
            </div>

            {/* Right Copyright + Credit + Back to Top */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <div className="flex flex-col items-center md:items-end gap-1.5 leading-snug">
                <p className="font-inter text-[11.5px] text-white/90 whitespace-nowrap">
                  © {new Date().getFullYear()} Sondhani. All rights reserved.
                </p>
                <a
                  href="https://nurulanambashir.gt.tc/?!=1&i=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sdn-credit-pill group inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-inter text-[11px] font-medium text-white whitespace-nowrap cursor-pointer"
                  aria-label="Design and Developed By Bashir (opens website in a new tab)"
                >
                  <Sparkles className="w-3 h-3 text-amber-100 shrink-0 relative z-10" strokeWidth={2.3} />
                  <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(64,6,22,0.5)]">
                    Design and Developed By{' '}
                    <span className="font-extrabold tracking-wide text-[#FFF6C2] underline decoration-[#FFF6C2]/80 decoration-2 underline-offset-2">
                      Bashir
                    </span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#FFF6C2] shrink-0 relative z-10 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.6} />
                </a>
              </div>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 font-inter text-[11.5px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
