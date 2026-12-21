import React from 'react';
import {
  Droplet,
  Award,
  FileCheck2,
  Calendar,
  PlusCircle,
  ShieldAlert,
  Clock,
  User,
  AlertTriangle,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { AvailabilityStatus, Certificate, DonationRecord, Donor } from '../../types';
import { evaluateDonorEligibility } from '../../utils/bloodUtils';
import { Button, Card, EmptyState, StatusBadge } from '../ui';
import { EligibilityCooldownRing } from './EligibilityCooldownRing';
import { SondhaniLogo } from '../common/SondhaniLogo';

interface DonorDashboardViewProps {
  currentDonor: Donor;
  donationHistory: DonationRecord[];
  certificates: Certificate[];
  onOpenRecordDonation: () => void;
  onRequestBlood: () => void;
  onViewCertificates: () => void;
  onViewProfile: () => void;
  onStatusChange: (status: AvailabilityStatus) => void;
}

export const DonorDashboardView: React.FC<DonorDashboardViewProps> = ({
  currentDonor,
  donationHistory,
  certificates,
  onOpenRecordDonation,
  onRequestBlood,
  onViewCertificates,
  onViewProfile,
  onStatusChange,
}) => {
  const isAvailable = currentDonor.availabilityStatus === 'available';
  const eligibility = evaluateDonorEligibility(currentDonor);
  const topAchievement =
    currentDonor.achievements.length > 0
      ? currentDonor.achievements[currentDonor.achievements.length - 1].name
      : 'No milestone tier unlocked yet';

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-7">
      {/* 90-Day Recovery Complete Reminder Banner */}
      {eligibility.readyForReminder && (
        <div
          role="status"
          className="rounded-[var(--radius-lg)] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[var(--accent-sage-ink)] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-display font-bold text-sm text-[var(--status-success-text)]">
                90-Day Rest Interval Complete — Eligible to Resume
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Your 90-day recovery window from {currentDonor.lastDonationDate || 'your previous donation'} has elapsed. If you feel healthy and ready (subject to routine SZMC blood bank screening), mark yourself available in the donor directory.
              </p>
            </div>
          </div>
          <Button
            variant="sage"
            size="sm"
            onClick={() => onStatusChange('available')}
            className="shrink-0 self-start sm:self-center"
          >
            Mark Myself Available
          </Button>
        </div>
      )}

      {/* Portal Header Card */}
      <Card padding="lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
              <SondhaniLogo className="w-7 h-7" rounded="rounded-full" />
              <span className="text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                SZMC Donor Portal · Shaheed Ziaur Rahman Medical College
              </span>
              {currentDonor.isVerifiedDonor ? (
                <StatusBadge label="Admin Verified Donor" tone="success" />
              ) : (
                <StatusBadge label="Pending Admin Verification" tone="warning" />
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
              Welcome back, {currentDonor.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xl leading-relaxed">
              Your dedication directly supports emergency wards, thalassemia patients, and surgery rooms at SZMC Hospital.
            </p>
          </div>

          <div className="p-4 rounded-[var(--radius-card)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-2 shrink-0">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Availability Status
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStatusChange('available')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isAvailable
                    ? 'bg-[#3B6B58] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-white' : 'bg-[#3B6B58]'}`} />
                <span>Available</span>
              </button>
              <button
                type="button"
                onClick={() => onStatusChange('ineligible')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  currentDonor.availabilityStatus === 'ineligible'
                    ? 'bg-[#D97706] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    currentDonor.availabilityStatus === 'ineligible' ? 'bg-white' : 'bg-[#D97706]'
                  }`}
                />
                <span>Cooldown</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <Card padding="md">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Donation Count</span>
            <Droplet className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {currentDonor.donationCount}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Verified whole blood donations
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Achievements</span>
            <Award className="w-4 h-4 text-[var(--status-warning-text)]" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--status-warning-text)] tabular-nums">
            {currentDonor.achievements.length}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">{topAchievement}</p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Certificates</span>
            <FileCheck2 className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
          </div>
          <div className="font-display text-3xl font-bold text-[var(--accent-primary)] dark:text-[#F4A5B5] tabular-nums">
            {certificates.length}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Official verifiable documents
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between text-[var(--text-muted)] mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Last Donation</span>
            <Calendar className="w-4 h-4 text-[var(--text-muted)]" />
          </div>
          <div className="font-display text-xl font-bold text-[var(--text-primary)] tabular-nums">
            {currentDonor.lastDonationDate || 'N/A'}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Next: {eligibility.state === 'cooldown_elapsed' ? 'Rest Complete' : currentDonor.estimatedNextEligibility}
          </p>
        </Card>
      </div>

      {/* Eligibility Warning + Cooldown Ring */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
              <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                Estimated Next Eligibility Interval
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Target Date:{' '}
              <span className="font-mono font-bold text-[var(--accent-primary)] dark:text-[#F4A5B5] tabular-nums">
                {eligibility.state === 'cooldown_elapsed' ? 'Ready (90-day rest met)' : currentDonor.estimatedNextEligibility}
              </span>
            </p>
          </div>
          <EligibilityCooldownRing donor={currentDonor} compact />
        </div>
        <div className="p-3.5 rounded-[var(--radius-md)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-[var(--status-warning-text)] shrink-0 mt-0.5" />
          <p className="text-[var(--status-warning-text)] text-[11px] leading-relaxed">
            <strong>Mandatory Medical Notice:</strong> This date is an informational estimate calculated with standard 90-day rest intervals. The system does NOT present software calculations as medical clearance. Actual donation eligibility is determined by physical medical screening, hemoglobin estimation, and blood bank safety protocols at SZMC Hospital.
          </p>
        </div>
      </Card>

      {/* Quick Actions */}
      <div>
        <h3 className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-3.5">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onRequestBlood}
            className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-secondary)]/50 text-left transition-colors group"
          >
            <div className="p-2.5 rounded-[var(--radius-card)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] w-fit mb-3">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-secondary)] transition-colors">
              Request Blood
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Submit emergency or scheduled patient requirement
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenRecordDonation}
            className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50 text-left transition-colors group"
          >
            <div className="p-2.5 rounded-[var(--radius-card)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5] w-fit mb-3">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] dark:group-hover:text-[#F4A5B5] transition-colors">
              Record Donation
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Log your recent donation for official verification
            </p>
          </button>

          <button
            type="button"
            onClick={onViewCertificates}
            className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50 text-left transition-colors group"
          >
            <div className="p-2.5 rounded-[var(--radius-card)] bg-[var(--status-success-bg)] text-[var(--accent-sage-ink)] w-fit mb-3">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] dark:group-hover:text-[#F4A5B5] transition-colors">
              My Certificates
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Download and verify your official Certificates of Honour
            </p>
          </button>

          <button
            type="button"
            onClick={onViewProfile}
            className="p-5 rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50 text-left transition-colors group"
          >
            <div className="p-2.5 rounded-[var(--radius-card)] bg-[var(--bg-inset)] text-[var(--text-primary)] w-fit mb-3">
              <User className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] dark:group-hover:text-[#F4A5B5] transition-colors">
              Digital Identity
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              View &amp; edit your public shareable donor profile
            </p>
          </button>
        </div>
      </div>

      {/* Recent Donations Log */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Recent Donation Submissions ({donationHistory.length})
          </h3>
          <button
            type="button"
            onClick={onViewProfile}
            className="text-xs text-[var(--accent-primary)] dark:text-[#F4A5B5] hover:underline font-semibold"
          >
            Full History &amp; Privacy
          </button>
        </div>

        {donationHistory.length === 0 ? (
          <EmptyState
            icon={<Droplet className="w-6 h-6 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />}
            title="No Donation Submissions Yet"
            description="Record a completed voluntary donation at SZMC Hospital to begin tracking your official milestones and certificates."
            action={
              <Button variant="primary" size="sm" onClick={onOpenRecordDonation}>
                Record Donation
              </Button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {donationHistory.slice(0, 5).map((item) => (
              <Card
                key={item.id}
                padding="sm"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5] flex items-center justify-center font-mono font-bold shrink-0">
                    #{item.donationNumber}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {item.bloodGroup} Donation
                      </span>
                      <StatusBadge
                        label={item.status}
                        tone={
                          item.status === 'verified'
                            ? 'success'
                            : item.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                        }
                      />
                    </div>
                    <p className="text-[var(--text-muted)] mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>{item.location}</span>
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right text-[var(--text-muted)]">
                  <div className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                    {item.date}
                  </div>
                  {item.verifiedBy && <div className="text-[11px]">By {item.verifiedBy}</div>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
