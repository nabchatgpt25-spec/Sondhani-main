import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import {
  EVENTS_AND_NEWS,
  EventNewsCategory,
  EventNewsItem,
} from '../../data/homepageProgramsData';
import { EventNewsCard, EventNewsReaderModal } from '../home/EventsNewsSection';

interface EventsNewsArchiveViewProps {
  events?: EventNewsItem[];
  onNavigate: (tab: string) => void;
}

const CATEGORIES: Array<'All' | EventNewsCategory> = [
  'All',
  'Blood Drive',
  'Health Camp',
  'Humanitarian Relief',
  'Campus',
];

export const EventsNewsArchiveView: React.FC<EventsNewsArchiveViewProps> = ({
  events = EVENTS_AND_NEWS,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | EventNewsCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventNewsItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.titleBn.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.venue.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, events]);

  return (
    <div className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('camps')}
          className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors"
        >
          View Upcoming Camps
        </button>
      </div>

      {/* Header */}
      <header className="text-center max-w-3xl mx-auto space-y-3 pb-6 border-b border-[var(--border-subtle)]">
        <p className="text-xs font-medium tracking-wide text-[#086A3B] dark:text-emerald-300">
          Sondhani SZMC Unit · সংবাদ ও কার্যক্রম আর্কাইভ
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.12] text-[var(--text-primary)] [text-wrap:balance]">
          Events &amp; News Archive
        </h1>
        <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
          <span className="h-[3px] w-14 rounded-full bg-[#086A3B]" />
          <span className="h-[3px] w-4 rounded-full bg-[#DC2323]" />
        </div>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          Complete bilingual record of Sondhani SZMC voluntary blood drives, Hepatitis B campaigns, rural medical camps, winter relief, and campus seminars.
        </p>
      </header>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter events and news by category"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#151C27] border border-[var(--border-subtle)] self-start"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#086A3B] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <label className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Bangla or English news..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#086A3B]/35"
          />
        </label>
      </div>

      {/* Results Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredItems.map((item, idx) => (
            <EventNewsCard
              key={item.id}
              item={item}
              index={idx}
              onSelect={setSelectedEvent}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-2">
          <p className="font-display font-semibold text-base text-[var(--text-primary)]">
            No events or news matched &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-2 inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold text-[#086A3B] dark:text-emerald-300 hover:underline"
          >
            Reset filters
          </button>
        </div>
      )}

      <EventNewsReaderModal
        item={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
};
