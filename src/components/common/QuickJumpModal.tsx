import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Droplet,
  Home,
  LayoutDashboard,
  MessageSquareHeart,
  Plus,
  Search,
  ShieldCheck,
  Siren,
  Tent,
  Trophy,
  UserCheck,
  X,
  Info,
  HelpCircle,
  Lock,
  FileText,
  BookOpen,
  Users,
  Newspaper,
  Clapperboard,
} from 'lucide-react';
import { BloodGroup, BloodRequest, DonationCamp, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { SONDHANI_WORKS } from '../../data/sondhaniWorks';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface QuickJumpItem {
  id: string;
  label: string;
  subtitle: string;
  group:
    | 'Navigation'
    | 'Blood Groups'
    | 'Quick Actions'
    | 'Active Camps'
    | 'Emergency Requests'
    | 'Donors';
  keywords: string;
  icon: React.ReactNode;
  run: () => void;
}

interface QuickJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectBloodGroup: (bg: BloodGroup) => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert: () => void;
  onSelectDonor?: (donor: Donor) => void;
  onSelectRequest?: (req: BloodRequest) => void;
  isStaff: boolean;
  isSignedIn: boolean;
  camps: DonationCamp[];
  donors?: Donor[];
  requests?: BloodRequest[];
}

export const QuickJumpModal: React.FC<QuickJumpModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onSelectBloodGroup,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onSelectDonor,
  onSelectRequest,
  isStaff,
  isSignedIn,
  camps,
  donors = [],
  requests = [],
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useModalScrollLock(isOpen);

  const items = useMemo<QuickJumpItem[]>(() => {
    const navItems: QuickJumpItem[] = [
      {
        id: 'nav-home',
        label: 'Home & Live SZMC Statistics',
        subtitle: 'Campus readiness overview and donor stats',
        group: 'Navigation',
        keywords: 'home stats landing overview',
        icon: <Home className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3]" />,
        run: () => onNavigateTab('home'),
      },
      {
        id: 'nav-find-blood',
        label: 'Find Compatible Donors',
        subtitle: 'Search verified SZMC student donors by blood group & batch',
        group: 'Navigation',
        keywords: 'find blood directory search donors',
        icon: <Search className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('find_blood'),
      },
      {
        id: 'nav-requests',
        label: 'Emergency Blood Requests Board',
        subtitle: 'Active SZMC Hospital ward alerts and pledges',
        group: 'Navigation',
        keywords: 'emergency blood requests alerts wards pledge',
        icon: <Siren className="w-4 h-4 text-[#B92F45] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('blood_requests'),
      },
      {
        id: 'nav-camps',
        label: 'Donation Camps & QR Pass',
        subtitle: 'Campus drives, schedule & attendee check-in pass',
        group: 'Navigation',
        keywords: 'camps donation drives schedule qr pass',
        icon: <Tent className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />,
        run: () => onNavigateTab('camps'),
      },
      {
        id: 'nav-leaderboard',
        label: 'SZMC Donor Leaderboard',
        subtitle: 'Top verified voluntary donors and unit honors',
        group: 'Navigation',
        keywords: 'leaderboard rank top heroes',
        icon: <Trophy className="w-4 h-4 text-[#92621A] dark:text-amber-300" />,
        run: () => onNavigateTab('leaderboard'),
      },
      {
        id: 'nav-donor-stories',
        label: 'Donor Stories — Video Originals',
        subtitle: 'Watch inspiring Sondhani Originals donor interviews & stories',
        group: 'Navigation',
        keywords: 'donor stories videos originals youtube watch interviews',
        icon: <Clapperboard className="w-4 h-4 text-[#B91026] dark:text-[#FF8DA6]" />,
        run: () => onNavigateTab('donor_stories'),
      },
      {
        id: 'nav-community',
        label: 'Community Stories & Feed',
        subtitle: 'Donor journeys and unit moments',
        group: 'Navigation',
        keywords: 'community stories feed posts',
        icon: <MessageSquareHeart className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('community'),
      },
      {
        id: 'nav-our-works',
        label: 'Our Works & 20 Unit Activities',
        subtitle: 'Blood donation, Hepatitis B, medical camps, winter relief & awareness',
        group: 'Navigation',
        keywords: `our works activities achievements ${SONDHANI_WORKS.map((w) => w.title).join(' ').toLowerCase()}`,
        icon: <BookOpen className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('our_works'),
      },
      {
        id: 'nav-leadership',
        label: 'Executive & Advisory Committees',
        subtitle: 'Unit leadership directory, chairperson, general secretary & faculty advisors',
        group: 'Navigation',
        keywords: 'leadership executive committee advisory chairperson secretary members',
        icon: <Users className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('leadership'),
      },
      {
        id: 'nav-events-news',
        label: 'Events & News Archive',
        subtitle: 'Bilingual unit dispatches, campus blood drives & humanitarian press updates',
        group: 'Navigation',
        keywords: 'events news press bilingual bangla archive dispatches updates',
        icon: <Newspaper className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />,
        run: () => onNavigateTab('events_news'),
      },
      {
        id: 'nav-about',
        label: 'About Sondhani SZMC',
        subtitle: 'Mission, campus history & voluntary principles',
        group: 'Navigation',
        keywords: 'about mission charter szmc history',
        icon: <Info className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3]" />,
        run: () => onNavigateTab('about'),
      },
      {
        id: 'nav-contact',
        label: 'Contact & 24/7 Help Desk',
        subtitle: 'Emergency helpline coordinates & donor FAQs',
        group: 'Navigation',
        keywords: 'contact help helpline faq support phone email',
        icon: <HelpCircle className="w-4 h-4 text-[#B92F45] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('contact'),
      },
      {
        id: 'nav-privacy',
        label: 'Privacy Policy',
        subtitle: 'Donor contact shielding & proof confidentiality',
        group: 'Navigation',
        keywords: 'privacy policy phone masking security',
        icon: <Lock className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3]" />,
        run: () => onNavigateTab('privacy'),
      },
      {
        id: 'nav-terms',
        label: 'Terms & Conditions',
        subtitle: 'Voluntary charter & clinical screening notice',
        group: 'Navigation',
        keywords: 'terms conditions rules disclaimer',
        icon: <FileText className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3]" />,
        run: () => onNavigateTab('terms'),
      },
    ];

    if (isSignedIn) {
      navItems.push(
        {
          id: 'nav-dashboard',
          label: 'My Donor Dashboard',
          subtitle: 'Availability status, eligibility timer & history',
          group: 'Navigation',
          keywords: 'dashboard portal availability cooldown',
          icon: <LayoutDashboard className="w-4 h-4 text-[#202A29] dark:text-[#F4F2ED]" />,
          run: () => onNavigateTab('dashboard'),
        },
        {
          id: 'nav-profile',
          label: 'My Digital Donor Passport',
          subtitle: 'Certificates, milestone roadmap & profile share link',
          group: 'Navigation',
          keywords: 'profile passport certificates',
          icon: <UserCheck className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
          run: () => onNavigateTab('profile'),
        }
      );
    }

    if (isStaff) {
      navItems.push({
        id: 'nav-admin',
        label: 'Admin & Verification Desk',
        subtitle: 'Approve donations, manage camps, CSV exports & notices',
        group: 'Navigation',
        keywords: 'admin super verification desk csv export roster',
        icon: <ShieldCheck className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
        run: () => onNavigateTab('admin'),
      });
    }

    const actionItems: QuickJumpItem[] = [
      {
        id: 'act-post-request',
        label: 'Post Emergency Blood Request',
        subtitle: 'Broadcast urgent need to compatible SZMC donors',
        group: 'Quick Actions',
        keywords: 'post new emergency request urgent blood',
        icon: <Plus className="w-4 h-4 text-[#B92F45] dark:text-[#F4A5B5]" />,
        run: onOpenEmergencyModal,
      },
      {
        id: 'act-verify-cert',
        label: 'Verify Certificate Authenticity',
        subtitle: 'Inspect an official Sondhani SZMC Certificate ID',
        group: 'Quick Actions',
        keywords: 'verify certificate id qr official authentic',
        icon: <Award className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />,
        run: onOpenVerifyCert,
      },
    ];

    const bloodItems: QuickJumpItem[] = BLOOD_GROUPS.map((bg) => ({
      id: `bg-${bg}`,
      label: `Filter Donors: ${bg}`,
      subtitle: `Open Find Blood pre-filtered to ${bg}`,
      group: 'Blood Groups',
      keywords: `blood group ${bg.toLowerCase()} donors`,
      icon: <Droplet className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />,
      run: () => onSelectBloodGroup(bg),
    }));

    const campItems: QuickJumpItem[] = camps
      .filter((c) => c.status !== 'completed')
      .slice(0, 3)
      .map((camp) => ({
        id: `camp-${camp.id}`,
        label: camp.name,
        subtitle: `${camp.status.toUpperCase()} • ${camp.date} • ${camp.location}`,
        group: 'Active Camps',
        keywords: `camp ${camp.name} ${camp.location} ${camp.date}`,
        icon: <Tent className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />,
        run: () => onNavigateTab('camps'),
      }));

    const openRequestItems: QuickJumpItem[] = requests
      .filter((r) => r.status !== 'fulfilled' && r.status !== 'rejected' && r.status !== 'expired')
      .slice(0, 4)
      .map((req) => ({
        id: `req-${req.id}`,
        label: `${req.bloodGroup} Needed • ${req.hospitalLocation}`,
        subtitle: `${req.urgency.toUpperCase()} • ${req.unitsRequired} unit${req.unitsRequired === 1 ? '' : 's'} • ${req.requesterName || 'Ward Case'}`,
        group: 'Emergency Requests',
        keywords: `emergency request ${req.bloodGroup} ${req.hospitalLocation} ${req.requesterName || ''} ${req.additionalInfo || ''} ${req.urgency}`,
        icon: <Siren className="w-4 h-4 text-[#B92F45] dark:text-[#F4A5B5]" />,
        run: () => (onSelectRequest ? onSelectRequest(req) : onNavigateTab('blood_requests')),
      }));

    const donorItems: QuickJumpItem[] = onSelectDonor
      ? donors.map((donor) => ({
          id: `donor-${donor.id}`,
          label: `${donor.fullName} (${donor.bloodGroup})`,
          subtitle: `${donor.batch} • ${donor.districtArea} • ${donor.availabilityStatus}`,
          group: 'Donors',
          keywords: `donor ${donor.fullName} ${donor.bloodGroup} ${donor.batch} ${donor.districtArea}`,
          icon: <UserCheck className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD]" />,
          run: () => onSelectDonor(donor),
        }))
      : [];

    return [
      ...navItems,
      ...actionItems,
      ...openRequestItems,
      ...bloodItems,
      ...campItems,
      ...donorItems,
    ];
  }, [
    camps,
    donors,
    isSignedIn,
    isStaff,
    onNavigateTab,
    onOpenEmergencyModal,
    onOpenVerifyCert,
    onSelectBloodGroup,
    onSelectDonor,
    onSelectRequest,
    requests,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items.filter((item) => item.group !== 'Donors');
    }
    const matches = items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
    let donorCount = 0;
    return matches.filter((item) => {
      if (item.group !== 'Donors') return true;
      donorCount += 1;
      return donorCount <= 5;
    });
  }, [items, query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (filteredItems.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const picked = filteredItems[activeIndex] ?? filteredItems[0];
        if (picked) {
          onClose();
          picked.run();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filteredItems, isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Navigation"
    >
      <div className="relative w-full max-w-xl rounded-[28px] p-[2px] animate-scale-up">
        <span aria-hidden="true" className="pro-modal-aura">
          <span className="pro-modal-spinner" />
        </span>
        <span aria-hidden="true" className="pro-modal-ring">
          <span className="pro-modal-spinner" />
        </span>
        <div className="relative z-10 w-full rounded-[26px] bg-[linear-gradient(145deg,rgba(255,255,255,0.95),rgba(255,244,247,0.88))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.95),rgba(14,18,24,0.9))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/70 dark:border-white/15 text-[#171E26] dark:text-white shadow-[0_28px_72px_-14px_rgba(121,26,53,0.28),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78)] overflow-hidden">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />

        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/80 dark:border-white/10">
          <Search className="w-4 h-4 text-[#4B5563] dark:text-[#9BA6A3] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, blood group (O-), donor, ward request, or action..."
            className="w-full bg-transparent text-sm font-medium outline-none text-[#171E26] dark:text-white placeholder:text-[#6B7280]/75 dark:placeholder:text-[#9BA6A3]/70"
          />
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile w-8 h-8 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 border border-white/95 dark:border-white/15 flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white shadow-xs shrink-0"
            aria-label="Close Quick Jump"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2.5 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#4B5563] dark:text-[#9BA6A3]">
              No matching pages, blood groups, or actions found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onClose();
                    item.run();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all ${
                    selected
                      ? 'bg-white/85 dark:bg-white/[0.12] border border-white dark:border-[#F4A5B5]/35 shadow-xs'
                      : 'border border-transparent hover:bg-white/60 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="p-2 rounded-xl border border-white/90 dark:border-white/12 bg-white/80 dark:bg-white/10 shrink-0">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate text-[#171E26] dark:text-white">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-[#4B5563] dark:text-[#9BA6A3] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-[#4B5563] dark:text-[#9BA6A3] uppercase tracking-wider shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-white/80 dark:border-white/10 bg-white/45 dark:bg-white/[0.03] flex items-center justify-between text-[11px] text-[#4B5563] dark:text-[#9BA6A3]">
          <span>Use ↑ ↓ arrows to highlight, Enter to jump</span>
          <span className="font-mono">Ctrl/Cmd + K • Esc</span>
        </div>
        </div>
      </div>
    </div>
  );
};
