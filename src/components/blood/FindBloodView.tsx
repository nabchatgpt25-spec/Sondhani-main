import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Droplet,
  ShieldCheck,
  GraduationCap,
  ArrowUpDown,
} from 'lucide-react';
import { BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS, getCompatibleDonorsFor, isBloodCompatible } from '../../utils/bloodUtils';
import { Button, DonorCard, DonorCardSkeleton, EmptyState } from '../ui';

interface FindBloodViewProps {
  donors?: Donor[];
  isLoading?: boolean;
  initialBloodGroup?: BloodGroup | 'ALL';
  onSelectDonor: (donor: Donor) => void;
  onRequestBlood: () => void;
  onOpenContactModal?: (donor: Donor) => void;
}

export const FindBloodView: React.FC<FindBloodViewProps> = ({
  donors = [],
  isLoading = false,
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

  const inputClass =
    'w-full py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[var(--accent-primary)] transition-colors';

  const resetFilters = () => {
    setSelectedBloodGroup('ALL');
    setRecipientBloodGroup('NONE');
    setSelectedArea('ALL');
    setSelectedBatch('ALL');
    setOnlyAvailable(false);
    setSearchQuery('');
  };

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] uppercase tracking-[0.08em] mb-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Shaheed Ziaur Rahman Medical College Donor Directory</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Find SZMC Blood Donors
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Search verified donors by blood group, batch, and Bogura campus area.
            Privacy controls shield personal contact numbers until an authorized request is sent.
          </p>
        </div>
        <Button
          variant="crimson"
          size="md"
          onClick={onRequestBlood}
          leftIcon={<Droplet className="w-4 h-4 fill-white" />}
          className="shrink-0 self-start md:self-auto"
        >
          Post Blood Request
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search donor name, batch, hostel, or ward..."
              className={`${inputClass} pl-10 pr-4`}
            />
          </div>

          <div>
            <select
              aria-label="Filter by hostel or area"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className={`${inputClass} px-3.5`}
            >
              <option value="ALL">All Campus Hostels / Areas</option>
              {areas
                .filter((a) => a !== 'ALL')
                .map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
            </select>
          </div>

          <div className="relative">
            <GraduationCap className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by SZMC batch or year"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className={`${inputClass} pl-9 pr-3`}
            >
              <option value="ALL">All SZMC Batches</option>
              {batches
                .filter((b) => b !== 'ALL')
                .map((batch) => (
                  <option key={batch} value={batch}>
                    {batch}
                  </option>
                ))}
            </select>
          </div>

          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort donors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className={`${inputClass} pl-9 pr-3`}
            >
              <option value="smart">Sort: Ready &amp; Verified</option>
              <option value="available_first">Sort: Available Now First</option>
              <option value="most_donations">Sort: Most Donations</option>
            </select>
          </div>
        </div>

        {/* Blood Group Selector */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <label className="text-[11px] font-mono font-semibold text-[#525E5C] dark:text-[#9BA6A3] uppercase tracking-[0.08em]">
              Filter by Donor Blood Group
            </label>
            <button
              type="button"
              onClick={() => {
                setSelectedBloodGroup('ALL');
                setRecipientBloodGroup('NONE');
                setSelectedArea('ALL');
                setSelectedBatch('ALL');
                setOnlyAvailable(false);
                setSearchQuery('');
              }}
              className="text-xs font-medium text-[#761D32] dark:text-[#F4A5B5] hover:underline"
            >
              Reset Filters
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedBloodGroup('ALL')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedBloodGroup === 'ALL'
                  ? 'bg-[#761D32] text-white'
                  : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] hover:bg-[#EFECE5] dark:hover:bg-[#232B33]'
              }`}
            >
              All Groups
            </button>
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => {
                  setSelectedBloodGroup(bg);
                  setRecipientBloodGroup('NONE');
                }}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors flex items-center gap-1.5 ${
                  selectedBloodGroup === bg
                    ? 'bg-[#761D32] text-white'
                    : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/50'
                }`}
              >
                <Droplet
                  className={`w-3.5 h-3.5 ${
                    selectedBloodGroup === bg ? 'fill-white' : 'text-[#761D32] dark:text-[#F4A5B5]'
                  }`}
                />
                <span>{bg}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compatibility Matcher */}
        <div className="pt-4 border-t border-[#E2DDD5] dark:border-[#232B33] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
              Need blood for a specific patient group?
            </span>
            <select
              aria-label="Patient blood group compatibility filter"
              value={recipientBloodGroup}
              onChange={(e) => {
                setRecipientBloodGroup(e.target.value as any);
                setSelectedBloodGroup('ALL');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-xs text-[#761D32] dark:text-[#F4A5B5] font-semibold focus:outline-none focus:border-[#761D32]"
            >
              <option value="NONE">Select Patient Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  Patient is {bg} (Show Compatible)
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#202A29] dark:text-[#F4F2ED] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded border-[#E2DDD5] dark:border-[#232B33] text-[#761D32] focus:ring-[#761D32] w-4 h-4 accent-[#761D32]"
            />
            <span>Show Only Currently Eligible Donors</span>
          </label>
        </div>

        {compatibleGroupsBreakdown.length > 0 && (
          <div className="pt-3 border-t border-[#E2DDD5] dark:border-[#232B33] flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#525E5C] dark:text-[#9BA6A3]">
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
                className="px-2.5 py-1 rounded-lg bg-[#761D32]/10 hover:bg-[#761D32]/15 border border-[#761D32]/25 text-[11px] font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] flex items-center gap-1.5"
                title={`Filter directory to ${item.group} donors`}
              >
                <span>{item.group}</span>
                <span className="text-[#525E5C] dark:text-[#9BA6A3] font-normal tabular-nums">
                  ({item.availableCount} ready)
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] px-0.5">
        <span>
          Showing{' '}
          <strong className="font-mono text-[var(--text-primary)] tabular-nums">
            {filteredDonors.length}
          </strong>{' '}
          verified SZMC donors
        </span>
        <span className="text-[11px]">
          Privacy Policy: Direct phone contact is mediated via Sondhani Desk
        </span>
      </div>

      {/* Donor Cards Grid / Loading / Empty State */}
      {isLoading && safeDonors.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <DonorCardSkeleton />
          <DonorCardSkeleton />
          <DonorCardSkeleton />
        </div>
      ) : filteredDonors.length === 0 ? (
        <EmptyState
          icon={<Droplet className="w-7 h-7 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />}
          title="No Matching SZMC Donors Found"
          description="No donors match your current blood group, batch, or hostel filter parameters. Reset filters to view all registered donors."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset All Filters
            </Button>
          }
          className="max-w-lg mx-auto"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDonors.map((donor) => (
            <DonorCard
              key={donor.id}
              donor={donor}
              onSelect={onSelectDonor}
              onContact={onOpenContactModal}
            />
          ))}
        </div>
      )}
    </div>
  );
};
