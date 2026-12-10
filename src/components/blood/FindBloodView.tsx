import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Droplet, 
  MapPin, 
  ShieldCheck, 
  PhoneCall, 
  Eye, 
  CheckCircle2, 
  Clock,
  GraduationCap,
  ArrowUpDown,
} from 'lucide-react';
import { BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS, getCompatibleDonorsFor, isBloodCompatible } from '../../utils/bloodUtils';

interface FindBloodViewProps {
  donors?: Donor[];
  initialBloodGroup?: BloodGroup | 'ALL';
  onSelectDonor: (donor: Donor) => void;
  onRequestBlood: () => void;
  onOpenContactModal?: (donor: Donor) => void;
}

export const FindBloodView: React.FC<FindBloodViewProps> = ({
  donors = [],
  initialBloodGroup = 'ALL',
  onSelectDonor,
  onRequestBlood,
  onOpenContactModal,
}) => {
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup | 'ALL'>(initialBloodGroup);
  const [recipientBloodGroup, setRecipientBloodGroup] = useState<BloodGroup | 'NONE'>('NONE');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'smart' | 'available_first' | 'most_donations'>('smart');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSelectedBloodGroup(initialBloodGroup);
    if (initialBloodGroup !== 'ALL') {
      setRecipientBloodGroup('NONE');
    }
  }, [initialBloodGroup]);

  const safeDonors = donors || [];

  const compatibleGroupsBreakdown = useMemo(() => {
    if (recipientBloodGroup === 'NONE') return [];
    return getCompatibleDonorsFor(recipientBloodGroup).map((bg) => ({
      group: bg,
      availableCount: safeDonors.filter(
        (d) => d.bloodGroup === bg && d.availabilityStatus === 'available'
      ).length,
      totalCount: safeDonors.filter((d) => d.bloodGroup === bg).length,
    }));
  }, [recipientBloodGroup, safeDonors]);

  const areas = useMemo(() => {
    const list = Array.from(new Set(safeDonors.map((d) => d?.districtArea))).filter(Boolean).sort();
    return ['ALL', ...list];
  }, [safeDonors]);

  const batches = useMemo(() => {
    const list = Array.from(new Set(safeDonors.map((d) => d?.batch))).filter(Boolean).sort();
    return ['ALL', ...list];
  }, [safeDonors]);

  // Filter & sort donors
  const filteredDonors = useMemo(() => {
    const list = safeDonors.filter((donor) => {
      if (selectedBloodGroup !== 'ALL' && donor.bloodGroup !== selectedBloodGroup) {
        return false;
      }
      if (recipientBloodGroup !== 'NONE') {
        if (!isBloodCompatible(donor.bloodGroup, recipientBloodGroup)) {
          return false;
        }
      }
      if (selectedArea !== 'ALL' && donor.districtArea !== selectedArea) {
        return false;
      }
      if (selectedBatch !== 'ALL' && donor.batch !== selectedBatch) {
        return false;
      }
      if (onlyAvailable && donor.availabilityStatus !== 'available') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = donor.fullName.toLowerCase().includes(q);
        const matchesBatch = donor.batch.toLowerCase().includes(q);
        const matchesArea = donor.districtArea.toLowerCase().includes(q);
        if (!matchesName && !matchesBatch && !matchesArea) {
          return false;
        }
      }
      return true;
    });

    const availabilityScore = (status: Donor['availabilityStatus']) =>
      status === 'available' ? 2 : status === 'ineligible' ? 1 : 0;

    return [...list].sort((a, b) => {
      if (sortBy === 'most_donations') {
        if (b.donationCount !== a.donationCount) return b.donationCount - a.donationCount;
        return availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
      }
      if (sortBy === 'available_first') {
        const avDiff = availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
        if (avDiff !== 0) return avDiff;
        return a.fullName.localeCompare(b.fullName);
      }
      // 'smart': available now -> verified donor -> verified donation count
      const avDiff = availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
      if (avDiff !== 0) return avDiff;
      if (a.isVerifiedDonor !== b.isVerifiedDonor) return a.isVerifiedDonor ? -1 : 1;
      return b.donationCount - a.donationCount;
    });
  }, [
    safeDonors,
    selectedBloodGroup,
    recipientBloodGroup,
    selectedArea,
    selectedBatch,
    sortBy,
    onlyAvailable,
    searchQuery,
  ]);

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Shaheed Ziaur Rahman Medical College Donor Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Find SZMC Blood Donors
          </h1>
          <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
            Search verified donors by blood group, batch, and Bogura campus area. 
            Strict privacy controls protect donor contact details until authorized request.
          </p>
        </div>
        <button
          onClick={onRequestBlood}
          className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-700/30 flex items-center gap-2 transition-all shrink-0"
        >
          <Droplet className="w-4 h-4 fill-white" />
          <span>Post Blood Request</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-neutral-900/80 border border-white/10 p-5 backdrop-blur-xl space-y-5">
        {/* Search Bar, Hostel/Area, Batch & Sort */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search donor name, batch, hostel, or ward..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>

          <div>
            <select
              aria-label="Filter by hostel or area"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
            >
              <option value="ALL">All Campus Hostels / Areas</option>
              {areas.filter((a) => a !== 'ALL').map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <GraduationCap className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by SZMC batch or year"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
            >
              <option value="ALL">All SZMC Batches</option>
              {batches.filter((b) => b !== 'ALL').map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort donors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
            >
              <option value="smart">Sort: Ready &amp; Verified</option>
              <option value="available_first">Sort: Available Now First</option>
              <option value="most_donations">Sort: Most Donations</option>
            </select>
          </div>
        </div>

        {/* Blood Group Chips */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Filter by Donor Blood Group:
            </label>
            <button
              onClick={() => {
                setSelectedBloodGroup('ALL');
                setRecipientBloodGroup('NONE');
                setSelectedArea('ALL');
                setSelectedBatch('ALL');
                setOnlyAvailable(false);
                setSearchQuery('');
              }}
              className="text-[11px] text-red-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedBloodGroup('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedBloodGroup === 'ALL'
                  ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              All Groups
            </button>
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                onClick={() => {
                  setSelectedBloodGroup(bg);
                  setRecipientBloodGroup('NONE');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedBloodGroup === bg
                    ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                <Droplet className={`w-3.5 h-3.5 ${selectedBloodGroup === bg ? 'fill-white' : 'text-red-400'}`} />
                <span>{bg}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compatibility Matcher Tool */}
        <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-neutral-400">Need blood for a specific patient group?</span>
            <select
              value={recipientBloodGroup}
              onChange={(e) => {
                setRecipientBloodGroup(e.target.value as any);
                setSelectedBloodGroup('ALL');
              }}
              className="px-3 py-1 rounded-lg bg-neutral-950 border border-white/15 text-xs text-red-400 font-bold focus:outline-none"
            >
              <option value="NONE">Select Patient Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  Patient is {bg} (Show Compatible)
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded bg-neutral-950 border-white/20 text-red-600 focus:ring-red-500 w-4 h-4"
            />
            <span>Show Only Currently Eligible Donors</span>
          </label>
        </div>

        {compatibleGroupsBreakdown.length > 0 && (
          <div className="pt-3 border-t border-white/5 flex flex-wrap items-center gap-2 animate-fade-in">
            <span className="text-[11px] font-semibold text-neutral-400">
              Compatible donor groups for {recipientBloodGroup}:
            </span>
            {compatibleGroupsBreakdown.map((item) => (
              <button
                key={item.group}
                type="button"
                onClick={() => {
                  setSelectedBloodGroup(item.group);
                  setRecipientBloodGroup('NONE');
                }}
                className="btn-tactile px-2.5 py-1 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-700/40 text-[11px] font-bold text-red-200 flex items-center gap-1.5"
                title={`Filter directory to ${item.group} donors`}
              >
                <span>{item.group}</span>
                <span className="text-neutral-400 font-normal tabular-nums">
                  ({item.availableCount} ready)
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
        <span>
          Showing <strong className="text-white">{filteredDonors.length}</strong> verified SZMC donors
        </span>
        <span className="text-[11px] text-neutral-500">
          Privacy Policy: Personal contact is mediated via Sondhani Desk
        </span>
      </div>

      {/* Donor Cards Grid */}
      {filteredDonors.length === 0 ? (
        <div className="rounded-2xl bg-neutral-900/30 border border-white/10 p-12 text-center max-w-lg mx-auto">
          <Droplet className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No Donors Found</h3>
          <p className="text-xs text-neutral-400 mt-1 mb-5">
            No donors match your current filter parameters. Try clearing the blood group or area filter.
          </p>
          <button
            onClick={() => {
              setSelectedBloodGroup('ALL');
              setRecipientBloodGroup('NONE');
              setSelectedArea('ALL');
              setSelectedBatch('ALL');
              setOnlyAvailable(false);
              setSearchQuery('');
            }}
            className="btn-tactile px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white border border-white/10"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDonors.map((donor) => {
            const isAvailable = donor.availabilityStatus === 'available';

            return (
              <div
                key={donor.id}
                className="rounded-2xl bg-neutral-900/60 border border-white/10 p-5 backdrop-blur-md hover:border-white/25 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group shadow-lg shadow-black/20"
              >
                <div>
                  {/* Top row: Blood Group Badge & Availability */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={donor.avatarUrl}
                          alt={donor.fullName}
                          className="w-13 h-13 rounded-xl object-cover ring-2 ring-white/10"
                        />
                        <span
                          className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#090C12] ${
                            isAvailable ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          title={isAvailable ? 'Available to Donate' : 'Cooldown Period'}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-sm text-white group-hover:text-red-400 transition-colors">
                            {donor.fullName}
                          </h3>
                          {donor.isVerifiedDonor ? (
                            <span title="Verified by SZMC Admin" className="inline-flex shrink-0">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            </span>
                          ) : (
                            <span
                              className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold uppercase"
                              title="Awaiting Admin or Super Admin verification"
                            >
                              Unverified
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">{donor.batch}</p>
                      </div>
                    </div>

                    {/* Blood Group Indicator */}
                    <div className="px-3 py-1.5 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white font-black text-sm tracking-wider shadow-md shadow-red-700/30 border border-red-400/40 shrink-0">
                      {donor.bloodGroup}
                    </div>
                  </div>

                  {/* Donor Info Highlights */}
                  <div className="space-y-2 py-3 border-y border-white/5 text-xs text-neutral-300">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Area:</span>
                      </span>
                      <span className="font-medium text-white truncate max-w-[170px]">
                        {donor.districtArea}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400 flex items-center gap-1.5">
                        <Droplet className="w-3.5 h-3.5 text-red-400" />
                        <span>Verified Donations:</span>
                      </span>
                      <span className="font-bold text-red-400">{donor.donationCount} Times</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Status:</span>
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                          isAvailable
                            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40'
                            : donor.availabilityStatus === 'inactive'
                            ? 'bg-neutral-800/80 text-neutral-300 border border-white/15'
                            : 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
                        }`}
                      >
                        {isAvailable
                          ? 'Available Now'
                          : donor.availabilityStatus === 'inactive'
                          ? 'Paused'
                          : 'In Cooldown'}
                      </span>
                    </div>
                  </div>

                  {/* Bio / Quote snippet */}
                  {donor.bio && (
                    <p className="text-xs text-neutral-400 italic line-clamp-2 mt-3 mb-2">
                      "{donor.bio}"
                    </p>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 flex items-center gap-2">
                  <button
                    onClick={() => onSelectDonor(donor)}
                    className="btn-tactile flex-1 py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-white/10 flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </button>

                  {onOpenContactModal && (
                    <button
                      onClick={() => onOpenContactModal(donor)}
                      className="btn-tactile py-2 px-3.5 rounded-xl bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-900/30 flex items-center justify-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Contact</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
