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
import { EligibilityCooldownRing } from './EligibilityCooldownRing';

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
  const topAchievement =
    currentDonor.achievements.length > 0
      ? currentDonor.achievements[currentDonor.achievements.length - 1].name
      : 'No milestone tier unlocked yet';

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-red-950/60 via-neutral-900/90 to-neutral-900 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-900/40 border border-red-700/40 text-xs font-semibold text-red-300">
                <span>SZMC Donor Portal</span>
                <span>•</span>
                <span>Shaheed Ziaur Rahman Medical College</span>
              </div>
              {currentDonor.isVerifiedDonor ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Admin Verified Donor</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending Admin Verification</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white">
              Welcome back, {currentDonor.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-xl">
              Your dedication directly supports emergency wards, thalassemia patients, and surgery rooms at SZMC Hospital.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-950/80 border border-white/10 flex flex-col gap-2 shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Current Availability Status
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onStatusChange('available')}
                className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  isAvailable
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Available</span>
              </button>
              <button
                onClick={() => onStatusChange('ineligible')}
                className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  currentDonor.availabilityStatus === 'ineligible'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-900/40'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Cooldown</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Donation Count</span>
            <Droplet className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-3xl font-black text-white tabular-nums">{currentDonor.donationCount}</div>
          <p className="text-[11px] text-neutral-400 mt-1">Verified whole blood donations</p>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Achievements</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-400 tabular-nums">
            {currentDonor.achievements.length}
          </div>
          <p className="text-[11px] text-neutral-400 mt-1 truncate">{topAchievement}</p>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Certificates</span>
            <FileCheck2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-purple-400 tabular-nums">{certificates.length}</div>
          <p className="text-[11px] text-neutral-400 mt-1">Official verifiable documents</p>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Last Donation</span>
            <Calendar className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-lg font-bold text-white">{currentDonor.lastDonationDate || 'N/A'}</div>
          <p className="text-[11px] text-neutral-400 mt-1">Next: {currentDonor.estimatedNextEligibility}</p>
        </div>
      </div>

      {/* Eligibility Warning + Cooldown Ring */}
      <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-400" />
              <h3 className="font-bold text-sm text-white">Estimated Next Eligibility Interval</h3>
            </div>
            <p className="text-xs text-neutral-400">
              Target Date:{' '}
              <span className="font-mono font-bold text-red-400 tabular-nums">
                {currentDonor.estimatedNextEligibility}
              </span>
            </p>
          </div>
          <EligibilityCooldownRing donor={currentDonor} compact />
        </div>
        <div className="p-3.5 rounded-xl bg-neutral-950 border border-white/5 flex items-start gap-2.5 text-xs text-neutral-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-neutral-400 text-[11px] leading-relaxed">
            <strong className="text-neutral-200">Mandatory Medical Notice:</strong> This date is an informational estimate calculated with standard 90-day rest intervals. The system does NOT present software calculations as medical clearance. Actual donation eligibility is determined by physical medical screening, hemoglobin estimation, and blood bank safety protocols at SZMC Hospital.
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={onRequestBlood}
            className="btn-tactile p-5 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-red-500/50 hover:bg-neutral-900 hover:-translate-y-0.5 text-left transition-all group"
          >
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400 w-fit mb-3 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white group-hover:text-red-400 transition-colors">
              Request Blood
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              Submit emergency or scheduled patient requirement
            </p>
          </button>

          <button
            onClick={onOpenRecordDonation}
            className="btn-tactile p-5 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-red-500/50 hover:bg-neutral-900 hover:-translate-y-0.5 text-left transition-all group"
          >
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/40 text-rose-400 w-fit mb-3 group-hover:scale-105 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white group-hover:text-red-400 transition-colors">
              Record Donation
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              Log your recent donation for official verification
            </p>
          </button>

          <button
            onClick={onViewCertificates}
            className="btn-tactile p-5 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-purple-500/50 hover:bg-neutral-900 hover:-translate-y-0.5 text-left transition-all group"
          >
            <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-800/40 text-purple-400 w-fit mb-3 group-hover:scale-105 transition-transform">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white group-hover:text-purple-300 transition-colors">
              My Certificates
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              Download and verify your official Certificates of Honour
            </p>
          </button>

          <button
            onClick={onViewProfile}
            className="btn-tactile p-5 rounded-2xl bg-neutral-900/60 border border-white/10 hover:border-white/30 hover:bg-neutral-900 hover:-translate-y-0.5 text-left transition-all group"
          >
            <div className="p-3 rounded-xl bg-neutral-800 border border-white/10 text-neutral-300 w-fit mb-3 group-hover:scale-105 transition-transform">
              <User className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white group-hover:text-neutral-200 transition-colors">
              Digital Identity
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              View & edit your public shareable donor profile
            </p>
          </button>
        </div>
      </div>

      {/* Recent Donations Log */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Recent Donation Submissions ({donationHistory.length})
          </h3>
          <button
            onClick={onViewProfile}
            className="text-xs text-red-400 hover:underline font-medium"
          >
            Full History &amp; Privacy
          </button>
        </div>

        {donationHistory.length === 0 ? (
          <div className="p-6 rounded-2xl bg-neutral-900/40 border border-white/10 text-center text-xs text-neutral-400">
            No donation submissions recorded yet. Click <strong className="text-white">Record Donation</strong> after completing a voluntary donation at SZMC.
          </div>
        ) : (
          <div className="space-y-2.5">
            {donationHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-neutral-900/60 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400 flex items-center justify-center font-black shrink-0">
                    #{item.donationNumber}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white">
                        {item.bloodGroup} Donation
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border flex items-center gap-1 ${
                          item.status === 'verified'
                            ? 'bg-emerald-950/60 border-emerald-800/40 text-emerald-400'
                            : item.status === 'rejected'
                            ? 'bg-rose-950/60 border-rose-800/40 text-rose-400'
                            : 'bg-amber-950/60 border-amber-800/40 text-amber-300'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{item.status}</span>
                      </span>
                    </div>
                    <p className="text-neutral-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>{item.location}</span>
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right text-neutral-400">
                  <div className="font-semibold text-white">{item.date}</div>
                  {item.verifiedBy && <div className="text-[11px]">By {item.verifiedBy}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
