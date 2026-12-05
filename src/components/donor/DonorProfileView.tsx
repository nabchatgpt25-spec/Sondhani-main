import React, { useState } from 'react';
import { 
  Droplet, 
  Award, 
  FileCheck2, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  Share2, 
  ShieldCheck, 
  Clock, 
  ExternalLink,
  ChevronRight,
  Heart,
  MessageSquare,
  QrCode,
  Sparkles
} from 'lucide-react';
import { Achievement, Certificate, DonationRecord, Donor } from '../../types';

interface DonorProfileViewProps {
  donor: Donor;
  donationHistory: DonationRecord[];
  certificates: Certificate[];
  onOpenCertificate: (cert: Certificate) => void;
  onOpenRecordDonation: () => void;
  isOwner?: boolean;
}

export const DonorProfileView: React.FC<DonorProfileViewProps> = ({
  donor,
  donationHistory,
  certificates,
  onOpenCertificate,
  onOpenRecordDonation,
  isOwner = true,
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'donations' | 'achievements' | 'certificates'>('overview');
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const isAvailable = donor.availabilityStatus === 'available';

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-6 sm:py-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Curved Header & Cover Card */}
      <div className="relative rounded-3xl overflow-hidden bg-neutral-900 border border-white/10 shadow-2xl">
        {/* Cover image with crimson gradient overlay */}
        <div className="h-44 sm:h-56 w-full relative">
          <img
            src={donor.coverUrl || 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&auto=format&fit=crop&q=80'}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090C12] via-[#090C12]/60 to-transparent" />
          
          {/* Share Profile button top right */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={() => setShowShareModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Profile</span>
            </button>
          </div>
        </div>

        {/* Profile Identity Bar */}
        <div className="px-6 pb-6 pt-0 relative -mt-16 sm:-mt-20">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4">
            {/* Avatar & Identifiers */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <div className="relative">
                <img
                  src={donor.avatarUrl}
                  alt={donor.fullName}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover ring-4 ring-[#090C12] shadow-2xl"
                />
                {/* Blood Group Badge attached to avatar */}
                <div className="absolute -bottom-2 -right-2 px-3 py-1 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white font-black text-sm tracking-wider shadow-lg shadow-red-700/40 border-2 border-[#090C12]">
                  {donor.bloodGroup}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{donor.fullName}</h1>
                  {donor.isVerifiedDonor && (
                    <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-neutral-300 mt-1 flex-wrap">
                  <span className="font-semibold text-red-400">{donor.batch}</span>
                  <span className="text-neutral-500">•</span>
                  <span className="flex items-center gap-1 text-neutral-400">
                    <MapPin className="w-3 h-3 text-neutral-500" />
                    <span>{donor.districtArea}</span>
                  </span>
                  <span className="text-neutral-500">•</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 text-[10px] uppercase">
                    {donor.achievements.length > 0
                      ? donor.achievements[donor.achievements.length - 1].name
                      : 'REGISTERED DONOR'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            {isOwner && (
              <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                <button
                  onClick={onOpenRecordDonation}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 text-white font-bold text-xs shadow-lg shadow-red-700/30 flex items-center gap-1.5 transition-all"
                >
                  <Droplet className="w-3.5 h-3.5 fill-white" />
                  <span>Record Donation</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-center">
            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-white">{donor.donationCount}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Verified Donations
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-purple-400">{certificates.length}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Official Certificates
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-amber-400">{donor.achievements.length}</div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Badges Unlocked
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950/60 border border-white/5">
              <div className="flex items-center justify-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span className={`text-sm font-bold ${isAvailable ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isAvailable ? 'AVAILABLE' : 'COOLDOWN'}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
                Status
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'donations', label: `Donation History (${donationHistory.length})` },
          { id: 'achievements', label: `Achievements (${donor.achievements.length})` },
          { id: 'certificates', label: `Certificates (${certificates.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeSection === tab.id
                ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* Eligibility Card */}
          <div className="p-5 rounded-2xl bg-neutral-900/80 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-300">
                <Clock className="w-4 h-4 text-red-400" />
                <span>Next Estimated Eligibility</span>
              </div>
              <p className="text-lg font-black text-white">
                {donor.estimatedNextEligibility}
              </p>
              <p className="text-[11px] text-neutral-400 leading-normal max-w-xl">
                Notice: Software eligibility calculations are informational estimates based on the standard 90-day interval. 
                Actual medical clearance is established by donor health screening on the day of donation.
              </p>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-800/40 text-emerald-300 text-xs font-bold shrink-0">
              {isAvailable ? '✓ Ready to Donate' : '⏳ In Recovery Interval'}
            </div>
          </div>

          {/* Bio / Institutional Statement */}
          {donor.bio && (
            <div className="p-5 rounded-2xl bg-neutral-900/60 border border-white/10 space-y-2">
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                SZMC Donor Identity & Statement
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed italic">
                "{donor.bio}"
              </p>
            </div>
          )}

          {/* Recent Certificates Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Official Verifiable Certificates
              </h3>
              <button
                onClick={() => setActiveSection('certificates')}
                className="text-xs text-red-400 hover:underline flex items-center gap-1"
              >
                <span>View All ({certificates.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certificates.slice(0, 2).map((cert) => (
                <div
                  key={cert.id}
                  onClick={() => onOpenCertificate(cert)}
                  className="p-4 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-purple-950/30 border border-purple-500/20 hover:border-purple-500/40 transition-all cursor-pointer group shadow-lg"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="p-2.5 rounded-xl bg-purple-950/60 border border-purple-800/40 text-purple-300">
                      <Award className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400 bg-neutral-950 px-2 py-0.5 rounded border border-white/10">
                      {cert.id}
                    </span>
                  </div>
                  <h4 className="font-black text-sm text-white group-hover:text-purple-300 transition-colors">
                    {cert.achievementName}
                  </h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Recognizing {cert.verifiedDonationCount} verified blood donations
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-3 pt-3 border-t border-white/5">
                    <span>Issued: {cert.issueDate}</span>
                    <span className="text-purple-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                      <span>Inspect Certificate</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DONATIONS TIMELINE */}
      {activeSection === 'donations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Verified Donation Timeline
            </h3>
            <span className="text-xs text-neutral-500">
              Only authorized Sondhani verifications appear on official records.
            </span>
          </div>

          <div className="space-y-3">
            {donationHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-neutral-900/60 border border-white/10 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400 flex items-center justify-center font-black text-xs shrink-0">
                    #{String(item.donationNumber).padStart(2, '0')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">Donation #{item.donationNumber}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                          item.status === 'verified'
                            ? 'bg-emerald-950/60 border-emerald-800/40 text-emerald-400'
                            : item.status === 'rejected'
                            ? 'bg-rose-950/60 border-rose-800/40 text-rose-400'
                            : 'bg-amber-950/60 border-amber-800/40 text-amber-300'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span className="uppercase">{item.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-neutral-500" />
                      <span>{item.location}</span>
                    </p>
                    {item.verificationNotes && (
                      <p className="text-xs text-neutral-300 italic mt-1.5">
                        "{item.verificationNotes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-white/5 shrink-0 text-xs">
                  <div className="font-bold text-white flex items-center sm:justify-end gap-1">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{item.date}</span>
                  </div>
                  <div className="text-neutral-400 text-[11px] mt-0.5">
                    Verified by: <span className="text-neutral-300 font-medium">{item.verifiedBy || 'Sondhani Desk'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ACHIEVEMENTS */}
      {activeSection === 'achievements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                Official Sondhani Milestone Badges
              </h3>
              <p className="text-xs text-neutral-400">
                Badges automatically unlock as verified donations reach each milestone tier.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {donor.achievements.map((ach) => (
              <div
                key={ach.id}
                className="p-5 rounded-2xl bg-neutral-900/80 border border-amber-500/20 hover:border-amber-500/40 transition-all flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-black text-sm text-white">{ach.name}</h4>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-950 text-amber-400 uppercase">
                      {ach.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed mb-2">
                    {ach.description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Threshold: {ach.threshold} Donations</span>
                    <span className="text-emerald-400 font-semibold">✓ Unlocked</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CERTIFICATES */}
      {activeSection === 'certificates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
              Issued Certificates of Honour
            </h3>
            <span className="text-xs text-neutral-500">
              Click any certificate to inspect, verify, or download.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                onClick={() => onOpenCertificate(cert)}
                className="p-5 rounded-2xl bg-gradient-to-br from-[#0E121B] via-neutral-900 to-purple-950/40 border border-purple-500/30 hover:border-purple-500/60 transition-all cursor-pointer group shadow-xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-purple-400" />
                    <span className="font-bold text-sm text-white group-hover:text-purple-300">
                      {cert.achievementName}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/50">
                    {cert.id}
                  </span>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed mb-3">
                  In recognition of completing <strong className="text-white">{cert.verifiedDonationCount} verified donations</strong> for Shaheed Ziaur Rahman Medical College patients.
                </p>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-white/5">
                  <span className="text-neutral-400">Issued: {cert.issueDate}</span>
                  <span className="text-purple-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>View Certificate</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Profile Modal (Section 9 & 11) */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm rounded-3xl bg-[#0F1420] border border-white/20 p-6 shadow-2xl space-y-4 text-center">
            <h3 className="font-bold text-lg text-white">Share Your Digital Identity</h3>
            <p className="text-xs text-neutral-400">
              Inspire fellow students and Bogura citizens to step forward as voluntary donors.
            </p>

            {/* Share card preview */}
            <div className="p-4 rounded-2xl bg-neutral-950 border border-red-500/30 text-left space-y-2">
              <div className="flex items-center gap-3">
                <img
                  src={donor.avatarUrl}
                  alt={donor.fullName}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-red-500/40"
                />
                <div>
                  <h4 className="font-black text-sm text-white">{donor.fullName}</h4>
                  <p className="text-xs text-red-400 font-semibold">{donor.bloodGroup} • {donor.batch}</p>
                </div>
              </div>
              <p className="text-xs text-neutral-300 pt-2 border-t border-white/5">
                "Completed {donor.donationCount} verified blood donations with Sondhani SZMC Bogura."
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-700/30 transition-all"
              >
                {copied ? 'Link Copied!' : 'Copy Share Link'}
              </button>
              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs border border-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
