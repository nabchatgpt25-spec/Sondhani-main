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
} from 'lucide-react';
import { BloodGroup, BloodRequest, DonationCamp, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';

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

  const items = useMemo<QuickJumpItem[]>(() => {
    const navItems: QuickJumpItem[] = [
      {
        id: 'nav-home',
        label: 'Home & Live SZMC Statistics',
        subtitle: 'Campus readiness overview and donor stats',
        group: 'Navigation',
        keywords: 'home stats landing overview',
        icon: <Home className="w-4 h-4 text-neutral-400" />,
        run: () => onNavigateTab('home'),
      },
      {
        id: 'nav-find-blood',
        label: 'Find Compatible Donors',
        subtitle: 'Search verified SZMC student donors by blood group & batch',
        group: 'Navigation',
        keywords: 'find blood directory search donors',
        icon: <Search className="w-4 h-4 text-red-400" />,
        run: () => onNavigateTab('find_blood'),
      },
      {
        id: 'nav-requests',
        label: 'Emergency Blood Requests Board',
        subtitle: 'Active SZMC Hospital ward alerts and pledges',
        group: 'Navigation',
        keywords: 'emergency blood requests alerts wards pledge',
        icon: <Siren className="w-4 h-4 text-red-500" />,
        run: () => onNavigateTab('blood_requests'),
      },
      {
        id: 'nav-camps',
        label: 'Donation Camps & QR Pass',
        subtitle: 'Campus drives, schedule & attendee check-in pass',
        group: 'Navigation',
        keywords: 'camps donation drives schedule qr pass',
        icon: <Tent className="w-4 h-4 text-emerald-400" />,
        run: () => onNavigateTab('camps'),
      },
      {
        id: 'nav-leaderboard',
        label: 'SZMC Donor Leaderboard',
        subtitle: 'Top verified voluntary donors and unit honors',
        group: 'Navigation',
        keywords: 'leaderboard rank top heroes',
        icon: <Trophy className="w-4 h-4 text-amber-400" />,
        run: () => onNavigateTab('leaderboard'),
      },
      {
        id: 'nav-community',
        label: 'Community Stories & Feed',
        subtitle: 'Donor journeys and unit moments',
        group: 'Navigation',
        keywords: 'community stories feed posts',
        icon: <MessageSquareHeart className="w-4 h-4 text-pink-400" />,
        run: () => onNavigateTab('community'),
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
          icon: <LayoutDashboard className="w-4 h-4 text-sky-400" />,
          run: () => onNavigateTab('dashboard'),
        },
        {
          id: 'nav-profile',
          label: 'My Digital Donor Passport',
          subtitle: 'Certificates, milestone roadmap & profile share link',
          group: 'Navigation',
          keywords: 'profile passport certificates',
          icon: <UserCheck className="w-4 h-4 text-purple-400" />,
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
        icon: <ShieldCheck className="w-4 h-4 text-red-400" />,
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
        icon: <Plus className="w-4 h-4 text-red-400" />,
        run: onOpenEmergencyModal,
      },
      {
        id: 'act-verify-cert',
        label: 'Verify Certificate Authenticity',
        subtitle: 'Inspect an official Sondhani SZMC Certificate ID',
        group: 'Quick Actions',
        keywords: 'verify certificate id qr official authentic',
        icon: <Award className="w-4 h-4 text-emerald-400" />,
        run: onOpenVerifyCert,
      },
    ];

    const bloodItems: QuickJumpItem[] = BLOOD_GROUPS.map((bg) => ({
      id: `bg-${bg}`,
      label: `Filter Donors: ${bg}`,
      subtitle: `Open Find Blood pre-filtered to ${bg}`,
      group: 'Blood Groups',
      keywords: `blood group ${bg.toLowerCase()} donors`,
      icon: <Droplet className="w-4 h-4 text-red-400" />,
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
        icon: <Tent className="w-4 h-4 text-emerald-400" />,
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
        icon: <Siren className="w-4 h-4 text-rose-400" />,
        run: () => (onSelectRequest ? onSelectRequest(req) : onNavigateTab('blood_requests')),
      }));

    const donorItems: QuickJumpItem[] = onSelectDonor
      ? donors.map((donor) => ({
          id: `donor-${donor.id}`,
          label: `${donor.fullName} (${donor.bloodGroup})`,
          subtitle: `${donor.batch} • ${donor.districtArea} • ${donor.availabilityStatus}`,
          group: 'Donors',
          keywords: `donor ${donor.fullName} ${donor.bloodGroup} ${donor.batch} ${donor.districtArea}`,
          icon: <UserCheck className="w-4 h-4 text-emerald-400" />,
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Navigation"
    >
      <div
        className="w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden animate-scale-up"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div
          className="flex items-center gap-3 px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, blood group (O-), donor, ward request, or action..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-500"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
            aria-label="Close Quick Jump"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-neutral-400">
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
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    selected
                      ? 'bg-red-600/15 border border-red-500/35'
                      : 'border border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="p-2 rounded-lg border shrink-0"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.label}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-4 py-2 border-t flex items-center justify-between text-[11px] text-neutral-500"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <span>Use ↑ ↓ arrows to highlight, Enter to jump</span>
          <span className="font-mono">Ctrl/Cmd + K • Esc</span>
        </div>
      </div>
    </div>
  );
};
