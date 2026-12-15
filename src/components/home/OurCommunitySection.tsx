import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import campDrivePhoto from '../../assets/images/community_camp_drive_1797318850995.jpg';
import volunteerCarePhoto from '../../assets/images/community_volunteer_care_1797318850019.jpg';
import medicalCampusPhoto from '../../assets/images/community_medical_campus_1797318850965.jpg';
import donorHonorPhoto from '../../assets/images/community_donor_honor_1797318853467.jpg';

interface OurCommunitySectionProps {
  campsCount?: number;
  postsCount?: number;
  verifiedDonationsCount?: number;
  onNavigate: (tab: string) => void;
}

export const OurCommunitySection: React.FC<OurCommunitySectionProps> = ({
  campsCount = 0,
  postsCount = 0,
  verifiedDonationsCount = 0,
  onNavigate,
}) => {
  return (
    <section
      aria-labelledby="our-community-heading"
      className="py-16 sm:py-24 bg-[var(--bg-canvas)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              Our Community
            </p>
            <h2
              id="our-community-heading"
              className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
            >
              One Medical Family. One Life-Saving Community.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="btn-tactile self-start md:self-auto min-h-[42px] px-5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Visit Community Feed</span>
            <ArrowUpRight className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
          </button>
        </div>

        {/* Asymmetric Editorial Photo Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Feature 1: Blood Donation Camps */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onNavigate('camps')}
            className="group lg:col-span-7 relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] text-left min-h-[300px] sm:min-h-[380px] shadow-[var(--shadow-sm)]"
          >
            <img
              src={campDrivePhoto}
              alt="Medical student volunteers coordinating a voluntary blood donation camp"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
            />
            <div className="relative h-full flex flex-col justify-end p-6 sm:p-8 text-white">
              <p className="text-xs font-mono text-white/80 tabular-nums mb-1.5">
                Blood Donation Camps · {campsCount} Listed Drives
              </p>
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1 max-w-lg">
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-white">
                    Campus &amp; District Blood Drives
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    Coordinated screening, student hospitality, and paperless QR check-in across SZMC and Bogura.
                  </p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 group-hover:bg-white/25 transition-colors">
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </span>
              </div>
            </div>
          </motion.button>

          {/* Right Stacked Column */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {/* Feature 2: Volunteer Participation */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigate('community')}
              className="group relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] text-left min-h-[220px] shadow-[var(--shadow-sm)]"
            >
              <img
                src={volunteerCarePhoto}
                alt="Medical volunteers supporting a blood donor with pre-donation care"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
              />
              <div className="relative h-full flex flex-col justify-end p-5 sm:p-6 text-white">
                <p className="text-[11px] font-mono text-white/80 tabular-nums mb-1">
                  Volunteer Care · {postsCount} Community Stories
                </p>
                <h3 className="font-display text-lg font-bold text-white">
                  Humanitarian Student Volunteers
                </h3>
                <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
                  Donor screening, hydration support, and round-the-clock ward coordination.
                </p>
              </div>
            </motion.button>

            {/* Bottom 2-up Mini Editorial Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Feature 3: Medical Campus Solidarity */}
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigate('about')}
                className="group relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] text-left min-h-[190px] shadow-[var(--shadow-xs)]"
              >
                <img
                  src={medicalCampusPhoto}
                  alt="Medical college courtyard and students walking between wards"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                />
                <div className="relative h-full flex flex-col justify-end p-4 text-white">
                  <p className="text-[11px] font-mono text-white/80 mb-0.5">SZMC Bogura</p>
                  <h3 className="font-display text-sm font-bold text-white">
                    Donation Activities
                  </h3>
                </div>
              </motion.button>

              {/* Feature 4: Community Achievements */}
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onNavigate('leaderboard')}
                className="group relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] text-left min-h-[190px] shadow-[var(--shadow-xs)]"
              >
                <img
                  src={donorHonorPhoto}
                  alt="Verified blood donor holding an official appreciation certificate"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                />
                <div className="relative h-full flex flex-col justify-end p-4 text-white">
                  <p className="text-[11px] font-mono text-white/80 tabular-nums mb-0.5">
                    {verifiedDonationsCount.toLocaleString()} Verified
                  </p>
                  <h3 className="font-display text-sm font-bold text-white">
                    Donor Honour Roll
                  </h3>
                </div>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
