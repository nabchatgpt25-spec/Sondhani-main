import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import campDrivePhoto from '../../assets/images/community_camp_drive_1797318850995.jpg';
import volunteerCarePhoto from '../../assets/images/community_volunteer_care_1797318850019.jpg';
import medicalCampusPhoto from '../../assets/images/community_medical_campus_1797318850965.jpg';
import donorHonorPhoto from '../../assets/images/community_donor_honor_1797318853467.jpg';

import type { HomepageCopyContent } from '../../types';

interface OurCommunitySectionProps {
  campsCount?: number;
  postsCount?: number;
  verifiedDonationsCount?: number;
  homepageContent?: HomepageCopyContent;
  onNavigate: (tab: string) => void;
}

export const OurCommunitySection: React.FC<OurCommunitySectionProps> = ({
  campsCount = 0,
  postsCount = 0,
  verifiedDonationsCount = 0,
  homepageContent,
  onNavigate,
}) => {
  const communityCards = [
    {
      id: 'camps',
      kicker: `Blood Drives · ${campsCount} Listed`,
      title: 'Campus & District Blood Drives',
      desc: 'Coordinated screening, student hospitality, and QR check-in across SZMC & Bogura.',
      image: campDrivePhoto,
      alt: 'Medical student volunteers coordinating a voluntary blood donation camp',
      tab: 'camps',
    },
    {
      id: 'volunteers',
      kicker: `Volunteer Care · ${postsCount} Stories`,
      title: 'Humanitarian Student Volunteers',
      desc: 'Donor screening, hydration support, and round-the-clock ward coordination.',
      image: volunteerCarePhoto,
      alt: 'Medical volunteers supporting a blood donor with pre-donation care',
      tab: 'community',
    },
    {
      id: 'activities',
      kicker: 'SZMC Bogura Campus',
      title: 'Donation Activities & Outreach',
      desc: 'Student solidarity, freshers orientation, and voluntary transfusion advocacy.',
      image: medicalCampusPhoto,
      alt: 'Medical college courtyard and students walking between wards',
      tab: 'about',
    },
    {
      id: 'honour',
      kicker: `${verifiedDonationsCount.toLocaleString()} Verified Units`,
      title: 'Donor Honour Roll & Milestones',
      desc: 'Recognizing regular voluntary donors with QR-verifiable Certificates of Honour.',
      image: donorHonorPhoto,
      alt: 'Verified blood donor holding an official appreciation certificate',
      tab: 'leaderboard',
    },
  ];

  return (
    <section
      aria-labelledby="our-community-heading"
      className="py-9 sm:py-11 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              {homepageContent?.communityEyebrow || 'Our Community'}
            </p>
            <h2
              id="our-community-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
            >
              {homepageContent?.communityTitle || 'One Medical Family. One Life-Saving Community.'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="btn-tactile self-start md:self-auto min-h-[38px] px-4 py-1.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Visit Community Feed</span>
            <ArrowUpRight className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
          </button>
        </div>

        {/* Tight 4-Column Desktop Community Card Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 items-stretch">
          {communityCards.map((card, idx) => (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigate(card.tab)}
              className="group relative rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] text-left min-h-[212px] sm:min-h-[224px] shadow-[var(--shadow-sm)] hover:-translate-y-1 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <img
                src={card.image}
                alt={card.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
              />
              <span className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center group-hover:bg-white/28 transition-colors">
                <ArrowUpRight className="w-3.5 h-3.5 text-white" />
              </span>
              <div className="relative h-full flex flex-col justify-end p-4 text-white">
                <p className="text-[11px] font-mono text-white/80 tabular-nums mb-1 truncate">
                  {card.kicker}
                </p>
                <h3 className="font-editorial text-base font-semibold leading-snug text-white line-clamp-2">
                  {card.title}
                </h3>
                <p className="text-[11.5px] text-white/80 mt-1 leading-relaxed line-clamp-2">
                  {card.desc}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};
