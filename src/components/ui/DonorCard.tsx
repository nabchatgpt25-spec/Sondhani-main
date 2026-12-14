import React from 'react';
import { MapPin, PhoneCall, Eye, ShieldCheck, GraduationCap } from 'lucide-react';
import type { Donor } from '../../types';
import { getAvailabilityMeta } from '../../utils/designSystem';
import { DonorAvatar } from '../common/DonorAvatar';
import { BloodGroupBadge, StatusBadge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';

export interface DonorCardProps {
  donor: Donor;
  onSelect: (donor: Donor) => void;
  onContact?: (donor: Donor) => void;
}

export const DonorCard: React.FC<DonorCardProps> = ({ donor, onSelect, onContact }) => {
  const availability = getAvailabilityMeta(donor.availabilityStatus);

  return (
    <Card interactive padding="md" className="flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <DonorAvatar
              src={donor.avatarUrl}
              name={donor.fullName}
              className="w-12 h-12 rounded-[var(--radius-md)] shrink-0"
              textClassName="text-sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-bold text-[15px] text-[var(--text-primary)] truncate">
                  {donor.fullName}
                </h3>
                {donor.isVerifiedDonor && (
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--accent-sage-ink)] shrink-0"
                    aria-label="Admin Verified Donor"
                  />
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5 min-w-0">
                <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate min-w-0">{donor.batch}</span>
                <span aria-hidden="true" className="shrink-0">·</span>
                <span className="font-mono tabular-nums shrink-0 whitespace-nowrap">
                  {donor.donationCount} donations
                </span>
              </p>
            </div>
          </div>

          <BloodGroupBadge bloodGroup={donor.bloodGroup} size="md" />
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
            <span className="truncate">{donor.districtArea}</span>
          </span>
          <StatusBadge
            label={availability.label}
            tone={availability.tone}
            liveDot={availability.liveDot}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          leftIcon={<Eye className="w-3.5 h-3.5" />}
          onClick={() => onSelect(donor)}
        >
          Profile
        </Button>
        {onContact && (
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
            onClick={() => onContact(donor)}
          >
            Request Contact
          </Button>
        )}
      </div>
    </Card>
  );
};
