import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Calendar, MapPin, X } from 'lucide-react';
import { EVENTS_AND_NEWS, EventNewsItem } from '../../data/homepageProgramsData';
import type { HomepageCopyContent } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface EventCardProps {
  item: EventNewsItem;
  index: number;
  onSelect: (item: EventNewsItem) => void;
}

const EventThumbnail: React.FC<{ src: string; alt: string; category: string }> = ({
  src,
  alt,
  category,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-[#F3ECE4] to-[#E9DFD3] dark:from-[#1A2331] dark:to-[#121822]">
        <span className="font-editorial text-base font-semibold text-[#761D32] dark:text-[#F4A5B5]">
          Sondhani SZMC News
        </span>
        <span className="text-xs text-[#6B625A] dark:text-[#96A2B4] mt-1">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
};

export const EventNewsCard: React.FC<EventCardProps> = ({ item, index, onSelect }) => (
  <motion.article
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.38, delay: (index % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
    className="group flex flex-col rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#131922] border border-[#E7E1D8] dark:border-white/10 shadow-[0_6px_20px_-12px_rgba(24,20,18,0.10)] hover:shadow-[0_14px_30px_-12px_rgba(24,20,18,0.18)] dark:shadow-none dark:hover:border-white/20 transition-all duration-200 hover:-translate-y-0.5"
  >
    <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
      <EventThumbnail src={item.imageUrl} alt={item.titleEn} category={item.category} />
    </div>

    <div className="flex-1 flex flex-col p-3.5 sm:p-4 space-y-2">
      <div className="flex items-center gap-1.5 text-[11px] text-[#6F6861] dark:text-[#96A2B4] tabular-nums truncate">
        <span className="shrink-0">{item.displayDate}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{item.category}</span>
      </div>

      <h3
        lang="bn"
        className="font-display text-sm sm:text-[15px] font-bold leading-snug text-[#1A2024] dark:text-[#F4F6FA] line-clamp-2"
      >
        {item.titleBn}
      </h3>

      <p className="text-xs font-medium text-[#525D5B] dark:text-[#9EA9B9] leading-relaxed line-clamp-2 flex-1">
        {item.titleEn}
      </p>

      <div className="pt-2 border-t border-[#EFEAE2] dark:border-white/10">
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#086A3B] dark:text-emerald-300 bg-[#EEF7F2] hover:bg-[#086A3B] hover:text-white dark:bg-emerald-500/12 dark:hover:bg-[#086A3B] dark:hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086A3B]"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  </motion.article>
);

interface EventNewsReaderModalProps {
  item: EventNewsItem | null;
  onClose: () => void;
}

export const EventNewsReaderModal: React.FC<EventNewsReaderModalProps> = ({ item, onClose }) => {
  useModalScrollLock(Boolean(item));

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-news-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close event article"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#1F2928] dark:text-[#F4F6FA] hover:bg-[#F4EFE8] dark:hover:bg-[#253042] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
          <EventThumbnail src={item.imageUrl} alt={item.titleEn} category={item.category} />
        </div>

        <div className="p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#636C6B] dark:text-[#9AA6B8] tabular-nums">
            <span className="font-semibold text-[#086A3B] dark:text-emerald-300">
              {item.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              {item.displayDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {item.venue}
            </span>
          </div>

          <div className="space-y-1.5 pb-3 border-b border-[#ECE6DD] dark:border-white/10">
            <h3
              id="event-news-modal-title"
              lang="bn"
              className="font-display text-xl sm:text-2xl font-bold text-[#182024] dark:text-[#F6F8FB] leading-snug"
            >
              {item.titleBn}
            </h3>
            <p className="font-editorial text-base sm:text-lg font-medium text-[#475351] dark:text-[#C5CFD9]">
              {item.titleEn}
            </p>
          </div>

          <div className="space-y-3 text-sm sm:text-[15px] text-[#333D3C] dark:text-[#CFD7E2] leading-[1.75]">
            {item.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div className="pt-3 flex justify-end border-t border-[#ECE6DD] dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Close Article
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface EventsNewsSectionProps {
  events?: EventNewsItem[];
  homepageContent?: HomepageCopyContent;
  onSeeAllEvents: () => void;
}

export const EventsNewsSection: React.FC<EventsNewsSectionProps> = ({
  events = EVENTS_AND_NEWS,
  homepageContent,
  onSeeAllEvents,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<EventNewsItem | null>(null);
  const featuredEvents = events.slice(0, 4);

  return (
    <section
      aria-labelledby="events-news-heading"
      className="py-9 sm:py-12 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#086A3B] dark:text-emerald-300">
            {homepageContent?.eventsEyebrow || 'Campus Dispatches · সংবাদ ও কার্যক্রম'}
          </p>
          <h2
            id="events-news-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            {homepageContent?.eventsHeading || 'Events & News'}
          </h2>
          <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
            <span className="h-[3px] w-11 rounded-full bg-[#086A3B]" />
            <span className="h-[3px] w-3.5 rounded-full bg-[#DC2323]" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {homepageContent?.eventsSubtitle ||
              'Bilingual highlights from voluntary blood drives, preventive health camps, and humanitarian campaigns led by Sondhani SZMC Unit.'}
          </p>
        </div>

        {/* Single Tight Row (4 Cards on Desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {featuredEvents.map((item, idx) => (
            <EventNewsCard
              key={item.id}
              item={item}
              index={idx}
              onSelect={setSelectedEvent}
            />
          ))}
        </div>

        {/* Bottom Centered See More CTA */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onSeeAllEvents}
            className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(8,106,59,0.42)] inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#086A3B] focus-visible:ring-offset-2"
          >
            <span>See More Events &amp; News</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      <EventNewsReaderModal
        item={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
};
