import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Eye,
  FolderKanban,
  Globe,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Loader2,
  Newspaper,
  Plus,
  Quote,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
  Users,
  Award,
} from 'lucide-react';
import type {
  CommitteeType,
  DonationCampaignItem,
  EventNewsCategory,
  EventNewsItem,
  LeadershipMember,
  OnGoingProjectItem,
  PastPresidentRecord,
  SiteContent,
  SiteSettings,
} from '../../types';
import { uploadMediaFile } from '../../utils/uploadImage';
import { DEFAULT_UNIT_NAME_BN, DEFAULT_UNIT_NAME_EN } from '../../data/defaultSiteContent';

type CmsSubTab =
  | 'executive'
  | 'advisory'
  | 'past_leadership'
  | 'mission_about'
  | 'projects'
  | 'events_news'
  | 'campaigns_home';

interface SuperAdminCmsStudioProps {
  siteContent: SiteContent;
  siteSettings: SiteSettings;
  accessToken?: string | null;
  onPreviewContent: (content: SiteContent) => void;
  onSaveSiteContent: (content: SiteContent) => Promise<boolean>;
  onResetSiteContent: () => Promise<void>;
  onSaveSiteSettings: (settings: SiteSettings) => Promise<void>;
  onPreviewSettings: (settings: SiteSettings) => void;
}

const EVENT_CATEGORIES: EventNewsCategory[] = [
  'Blood Drive',
  'Health Camp',
  'Humanitarian Relief',
  'Campus',
];

const ACTION_TAB_OPTIONS = [
  { value: 'blood_requests', label: 'Blood Requests' },
  { value: 'find_blood', label: 'Find Blood' },
  { value: 'camps', label: 'Donation Camps' },
  { value: 'community', label: 'Community Feed' },
  { value: 'our_works', label: 'Our Works' },
  { value: 'about', label: 'Who We Are' },
  { value: 'contact', label: 'Contact & Help' },
  { value: 'leadership', label: 'Committees' },
  { value: 'events_news', label: 'Events & News' },
];

function moveItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

interface ImageFieldProps {
  label: string;
  value?: string;
  aspectClass?: string;
  accessToken?: string | null;
  onChange: (url: string) => void;
}

const CmsImageField: React.FC<ImageFieldProps> = ({
  label,
  value = '',
  aspectClass = 'w-24 h-28',
  accessToken,
  onChange,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadMediaFile(file, 'cms', accessToken);
      if (res?.url) {
        onChange(res.url);
      } else {
        setError('Upload failed.');
      }
    } catch (err: any) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <span className="block text-[11px] font-semibold opacity-75">{label}</span>
      <div className="flex flex-wrap items-start gap-3">
        <div
          className={`${aspectClass} rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-inset)] flex items-center justify-center shrink-0`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <ImageIcon className="w-5 h-5 opacity-40" />
          )}
        </div>
        <div className="flex-1 min-w-[200px] space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#761D32] hover:bg-[#5E1628] text-white text-xs font-semibold cursor-pointer transition-colors">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFile}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] font-semibold opacity-75 hover:opacity-100 hover:text-red-600 transition-colors"
              >
                Clear Photo
              </button>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste HTTPS image URL (/assets/... or https://...)"
            className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
          />
          {error && <p className="text-[11px] text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export const SuperAdminCmsStudio: React.FC<SuperAdminCmsStudioProps> = ({
  siteContent,
  siteSettings,
  accessToken,
  onPreviewContent,
  onSaveSiteContent,
  onResetSiteContent,
  onSaveSiteSettings,
  onPreviewSettings,
}) => {
  const [subTab, setSubTab] = useState<CmsSubTab>('executive');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [hasUnsavedContent, setHasUnsavedContent] = useState(false);
  const [hasUnsavedSettings, setHasUnsavedSettings] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!hasUnsavedContent) {
      setDraft(siteContent);
    }
  }, [siteContent, hasUnsavedContent]);

  useEffect(() => {
    if (!hasUnsavedSettings) {
      setSettingsDraft(siteSettings);
    }
  }, [siteSettings, hasUnsavedSettings]);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      const next = updater(prev);
      return next;
    });
    setHasUnsavedContent(true);
    setStatusMessage(null);
  };

  const updateSettingsDraft = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setSettingsDraft((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedSettings(true);
    setStatusMessage(null);
  };

  const handleApplyPreview = () => {
    onPreviewContent(draft);
    if (hasUnsavedSettings) onPreviewSettings(settingsDraft);
    setStatusMessage('Live preview applied across the site (click "Save & Publish All" to persist permanently).');
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const ok = await onSaveSiteContent(draft);
      if (ok) {
        setHasUnsavedContent(false);
      }
      if (hasUnsavedSettings) {
        await onSaveSiteSettings(settingsDraft);
        setHasUnsavedSettings(false);
      }
      if (ok) {
        setStatusMessage('All website content changes saved and published live.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardDraft = () => {
    setDraft(siteContent);
    setSettingsDraft(siteSettings);
    setHasUnsavedContent(false);
    setHasUnsavedSettings(false);
    onPreviewContent(siteContent);
    onPreviewSettings(siteSettings);
    setStatusMessage('Draft changes discarded.');
  };

  const handleResetAll = async () => {
    setResetting(true);
    try {
      await onResetSiteContent();
      setHasUnsavedContent(false);
      setConfirmReset(false);
      setStatusMessage('Website content reset to built-in Sondhani SZMC defaults.');
    } finally {
      setResetting(false);
    }
  };

  // Committee Helpers
  const renderCommitteeEditor = (committee: CommitteeType) => {
    const fieldKey = committee === 'executive' ? 'executiveCommittee' : 'advisoryCommittee';
    const members = draft[fieldKey];
    const heading = committee === 'executive' ? 'Executive Committee' : 'Advisory Committee';
    const EXECUTIVE_MAX = 35;
    const isAtExecutiveCap = committee === 'executive' && members.length >= EXECUTIVE_MAX;

    const updateMember = (index: number, patch: Partial<LeadershipMember>) => {
      updateDraft((prev) => {
        const list = [...prev[fieldKey]];
        list[index] = { ...list[index], ...patch };
        return { ...prev, [fieldKey]: list };
      });
    };

    const addMember = () => {
      if (committee === 'executive' && members.length >= EXECUTIVE_MAX) {
        setStatusMessage(`Executive Committee limit reached (${EXECUTIVE_MAX} cards maximum).`);
        return;
      }
      const nextSlotNumber = members.length + 1;
      const newMember: LeadershipMember = {
        id: `${committee}-${Date.now()}`,
        committee,
        featured: members.filter((m) => m.featured).length < 3,
        name:
          committee === 'executive'
            ? `Executive Member Slot ${nextSlotNumber}`
            : 'New Advisory Member',
        designation: committee === 'executive' ? 'Executive Member' : 'Advisor',
        affiliation: 'Sondhani SZMC Unit · Bogura',
        tenure: committee === 'executive' ? '2025–2026 Session' : 'Advisory Board',
        officeDesk: committee === 'executive' ? 'Open Executive Seat' : 'Unit Desk',
        photoUrl: '',
        initials: committee === 'executive' ? String(nextSlotNumber) : 'SZ',
        speech: '',
        bio: '',
        responsibilities: ['Supports voluntary blood donation and humanitarian programs'],
      };
      updateDraft((prev) => ({ ...prev, [fieldKey]: [...prev[fieldKey], newMember] }));
    };

    const deleteMember = (index: number) => {
      updateDraft((prev) => ({
        ...prev,
        [fieldKey]: prev[fieldKey].filter((_, i) => i !== index),
      }));
    };

    const moveMember = (from: number, to: number) => {
      updateDraft((prev) => ({
        ...prev,
        [fieldKey]: moveItem(prev[fieldKey], from, to),
      }));
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold">
              {heading} (
              {committee === 'executive'
                ? `${members.length} / ${EXECUTIVE_MAX} Cards`
                : `${members.length} Members`}
              )
            </h3>
            <p className="text-xs opacity-70">
              {committee === 'executive'
                ? `Manage up to ${EXECUTIVE_MAX} executive member cards. Empty seats can be edited with photos, names, roles, and speeches anytime.`
                : 'Upload portraits, edit names, designations, official speeches (“Speaks”), biographies, and toggle who appears on the homepage.'}
            </p>
          </div>
          <button
            type="button"
            onClick={addMember}
            disabled={isAtExecutiveCap}
            title={
              isAtExecutiveCap
                ? `Maximum ${EXECUTIVE_MAX} executive cards reached`
                : undefined
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-xs font-semibold transition-colors ${
              isAtExecutiveCap
                ? 'bg-[#761D32]/40 cursor-not-allowed'
                : 'bg-[#761D32] hover:bg-[#5E1628]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>
              {isAtExecutiveCap
                ? `Max ${EXECUTIVE_MAX} Reached`
                : `Add ${committee === 'executive' ? 'Executive' : 'Advisor'}`}
            </span>
          </button>
        </div>

        {/* Section Header Copy */}
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold opacity-75">Section Eyebrow</span>
            <input
              type="text"
              value={
                committee === 'executive'
                  ? draft.homepage.executiveEyebrow
                  : draft.homepage.advisoryEyebrow
              }
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homepage: {
                    ...prev.homepage,
                    [committee === 'executive' ? 'executiveEyebrow' : 'advisoryEyebrow']: e.target.value,
                  },
                }))
              }
              className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold opacity-75">Section Heading</span>
            <input
              type="text"
              value={
                committee === 'executive'
                  ? draft.homepage.executiveHeading
                  : draft.homepage.advisoryHeading
              }
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homepage: {
                    ...prev.homepage,
                    [committee === 'executive' ? 'executiveHeading' : 'advisoryHeading']: e.target.value,
                  },
                }))
              }
              className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold opacity-75">Section Subtitle</span>
            <input
              type="text"
              value={
                committee === 'executive'
                  ? draft.homepage.executiveSubtitle
                  : draft.homepage.advisorySubtitle
              }
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homepage: {
                    ...prev.homepage,
                    [committee === 'executive' ? 'executiveSubtitle' : 'advisorySubtitle']: e.target.value,
                  },
                }))
              }
              className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
            />
          </label>
        </div>

        <div className="space-y-4">
          {members.map((member, index) => (
            <div
              key={member.id}
              className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--bg-inset)]">
                    #{index + 1}
                  </span>
                  <span className="font-display font-bold text-sm truncate">
                    {member.name || 'Unnamed Member'}
                  </span>
                  <span className="text-xs opacity-65 truncate">— {member.designation}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={member.featured}
                      onChange={(e) => updateMember(index, { featured: e.target.checked })}
                      className="rounded"
                    />
                    <Star className={`w-3 h-3 ${member.featured ? 'text-amber-500 fill-amber-500' : 'opacity-40'}`} />
                    <span>Featured on Home</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => moveMember(index, index - 1)}
                    disabled={index === 0}
                    title="Move Up"
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30 hover:bg-[var(--bg-inset)]"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMember(index, index + 1)}
                    disabled={index === members.length - 1}
                    title="Move Down"
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30 hover:bg-[var(--bg-inset)]"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMember(index)}
                    disabled={members.length <= 1}
                    title="Remove Member"
                    className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <CmsImageField
                label="Portrait Image (3:4 Editorial Portrait)"
                value={member.photoUrl || ''}
                aspectClass="w-20 h-28"
                accessToken={accessToken}
                onChange={(url) => updateMember(index, { photoUrl: url })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Full Name</span>
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => updateMember(index, { name: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Designation / Role</span>
                  <input
                    type="text"
                    value={member.designation}
                    onChange={(e) => updateMember(index, { designation: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Affiliation / Batch</span>
                  <input
                    type="text"
                    value={member.affiliation}
                    onChange={(e) => updateMember(index, { affiliation: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Session / Tenure</span>
                  <input
                    type="text"
                    value={member.tenure}
                    onChange={(e) => updateMember(index, { tenure: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Office Desk</span>
                  <input
                    type="text"
                    value={member.officeDesk}
                    onChange={(e) => updateMember(index, { officeDesk: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Fallback Initials</span>
                  <input
                    type="text"
                    maxLength={4}
                    value={member.initials}
                    onChange={(e) => updateMember(index, { initials: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono"
                  />
                </label>
              </div>

              {/* Official Speech / Speaks */}
              <label className="block space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#761D32] dark:text-[#F4A5B5]">
                  <Quote className="w-3.5 h-3.5" />
                  <span>Speech / Official Message (&ldquo;Speaks&rdquo;)</span>
                </span>
                <textarea
                  rows={2}
                  value={member.speech || ''}
                  onChange={(e) => updateMember(index, { speech: e.target.value })}
                  placeholder="Write this leader's personal message or speech quote (displayed on portrait card & profile modal)..."
                  className="w-full px-3 py-2 rounded-lg border border-[#761D32]/25 dark:border-[#F4A5B5]/25 bg-[var(--bg-canvas)] text-xs leading-relaxed"
                />
              </label>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Biography / Overview</span>
                  <textarea
                    rows={3}
                    value={member.bio}
                    onChange={(e) => updateMember(index, { bio: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs leading-relaxed"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">
                    Key Responsibilities (one per line)
                  </span>
                  <textarea
                    rows={3}
                    value={member.responsibilities.join('\n')}
                    onChange={(e) =>
                      updateMember(index, {
                        responsibilities: e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs leading-relaxed"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPastPresidentsEditor = () => {
    const members = draft.pastPresidents ?? [];

    const updatePast = (index: number, patch: Partial<PastPresidentRecord>) => {
      updateDraft((prev) => {
        const list = [...(prev.pastPresidents ?? [])];
        list[index] = { ...list[index], ...patch };
        return { ...prev, pastPresidents: list };
      });
    };

    const addPast = () => {
      const nextNum = members.length + 1;
      const newRecord: PastPresidentRecord = {
        id: `past-${Date.now()}`,
        eraLabel: '2025 – 2026',
        fromDate: '01/01/2025',
        toDate: 'Present',
        name: `New Past President ${nextNum}`,
        roleTitle: 'President',
        spotlightRole: 'President (2025–2026)',
        photoUrl: '',
        initials: 'PP',
        quote: 'Serving humanity through voluntary blood donation.',
        bio: 'Led Sondhani SZMC Unit blood donation drives, emergency ward support, and humanitarian initiatives.',
        contributions: [
          'Guided voluntary blood donation camps',
          'Strengthened emergency donor dispatch',
        ],
        batchLabel: 'MBBS Alumni · SZMC',
        officeDesk: 'Unit Leadership',
      };
      updateDraft((prev) => ({
        ...prev,
        pastPresidents: [...(prev.pastPresidents ?? []), newRecord],
      }));
    };

    const deletePast = (index: number) => {
      updateDraft((prev) => ({
        ...prev,
        pastPresidents: (prev.pastPresidents ?? []).filter((_, i) => i !== index),
      }));
    };

    const movePast = (from: number, to: number) => {
      updateDraft((prev) => ({
        ...prev,
        pastPresidents: moveItem(prev.pastPresidents ?? [], from, to),
      }));
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold">
              Past Leadership / Past Presidents ({members.length} Cards)
            </h3>
            <p className="text-xs opacity-70">
              Every record automatically generates a portrait card (7 per row on desktop) and adds a row to the Official Honor Board.
            </p>
          </div>
          <button
            type="button"
            onClick={addPast}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Past President</span>
          </button>
        </div>

        <div className="space-y-3">
          {members.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="px-2 py-0.5 rounded-full bg-[#FCE6ED] text-[#761D32] dark:bg-[#6E1A32]/50 dark:text-[#F8BAC8]">
                    #{idx + 1}
                  </span>
                  <span>{item.name}</span>
                  <span className="opacity-60 font-medium">({item.eraLabel})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => movePast(idx, idx - 1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-inset)] disabled:opacity-40"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePast(idx, idx + 1)}
                    disabled={idx === members.length - 1}
                    aria-label="Move down"
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-inset)] disabled:opacity-40"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePast(idx)}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-2">
                  <CmsImageField
                    label="Portrait"
                    value={item.photoUrl}
                    aspectClass="w-full h-32"
                    accessToken={accessToken}
                    onChange={(url) => updatePast(idx, { photoUrl: url })}
                  />
                </div>
                <div className="lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Full Name</span>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updatePast(idx, { name: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Era Label</span>
                    <input
                      type="text"
                      value={item.eraLabel}
                      onChange={(e) => updatePast(idx, { eraLabel: e.target.value })}
                      placeholder="e.g. 2024 – 2026"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Card Role Title</span>
                    <input
                      type="text"
                      value={item.roleTitle}
                      onChange={(e) => updatePast(idx, { roleTitle: e.target.value })}
                      placeholder="President"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">From Date</span>
                    <input
                      type="text"
                      value={item.fromDate}
                      onChange={(e) => updatePast(idx, { fromDate: e.target.value })}
                      placeholder="01/01/2024"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">To Date</span>
                    <input
                      type="text"
                      value={item.toDate}
                      onChange={(e) => updatePast(idx, { toDate: e.target.value })}
                      placeholder="31/12/2025 or Present"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Optional Badge</span>
                    <input
                      type="text"
                      value={item.badgeLabel ?? ''}
                      onChange={(e) =>
                        updatePast(idx, { badgeLabel: e.target.value || undefined })
                      }
                      placeholder="Founding Era / Present Era"
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
                    <span className="text-[11px] font-semibold opacity-75">Spotlight Quote</span>
                    <input
                      type="text"
                      value={item.quote}
                      onChange={(e) => updatePast(idx, { quote: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[11px] font-semibold opacity-75">Biography</span>
                    <textarea
                      rows={2}
                      value={item.bio}
                      onChange={(e) => updatePast(idx, { bio: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">
                      Key Contributions (one per line)
                    </span>
                    <textarea
                      rows={2}
                      value={item.contributions.join('\n')}
                      onChange={(e) =>
                        updatePast(idx, {
                          contributions: e.target.value
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const navButtons: Array<{ id: CmsSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'executive', label: 'Executive Committee', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'advisory', label: 'Advisory Committee', icon: <Award className="w-3.5 h-3.5" /> },
    { id: 'past_leadership', label: 'Past Leadership', icon: <History className="w-3.5 h-3.5" /> },
    { id: 'mission_about', label: 'Mission, Vision & About', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'projects', label: 'On-Going Projects', icon: <FolderKanban className="w-3.5 h-3.5" /> },
    { id: 'events_news', label: 'Events & News', icon: <Newspaper className="w-3.5 h-3.5" /> },
    { id: 'campaigns_home', label: 'Donations & Homepage', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
  ];

  const hasAnyUnsaved = hasUnsavedContent || hasUnsavedSettings;

  return (
    <div className="space-y-5">
      {/* Top Sticky Action Header */}
      <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Globe className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
            <h2 className="font-display text-lg font-bold">Full-Website Content Manager (CMS)</h2>
            {hasAnyUnsaved && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 text-[11px] font-semibold">
                Unsaved Changes
              </span>
            )}
          </div>
          <p className="text-xs opacity-70">
            Edit committee portraits &amp; speeches, Mission &amp; Vision, Background, Projects, bilingual Events &amp; News, Donation Campaigns, and Homepage content—then publish live immediately.
          </p>
          {siteContent.updatedAt && (
            <p className="text-[11px] font-mono opacity-55">
              Last published: {new Date(siteContent.updatedAt).toLocaleString()}
              {siteContent.updatedBy ? ` by ${siteContent.updatedBy}` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleApplyPreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-inset)] text-xs font-semibold transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>

          {hasAnyUnsaved && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold opacity-75 hover:opacity-100"
            >
              Discard
            </button>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold opacity-80 hover:opacity-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-xs">
              <span className="font-semibold text-red-700 dark:text-red-300">Confirm reset?</span>
              <button
                type="button"
                onClick={handleResetAll}
                disabled={resetting}
                className="px-2 py-1 rounded-lg bg-red-600 text-white font-semibold"
              >
                {resetting ? 'Resetting...' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded-lg border border-red-200 dark:border-red-800"
              >
                No
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? 'Publishing...' : 'Save & Publish All'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="px-4 py-3 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {navButtons.map((btn) => {
          const active = subTab === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setSubTab(btn.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#761D32] text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
            >
              {btn.icon}
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EXECUTIVE COMMITTEE */}
      {subTab === 'executive' && renderCommitteeEditor('executive')}

      {/* TAB 2: ADVISORY COMMITTEE */}
      {subTab === 'advisory' && renderCommitteeEditor('advisory')}

      {/* TAB 2B: PAST LEADERSHIP */}
      {subTab === 'past_leadership' && renderPastPresidentsEditor()}

      {/* TAB 3: MISSION, VISION, BACKGROUND, OBJECTIVES, PRINCIPLES & FAQS */}
      {subTab === 'mission_about' && (
        <div className="space-y-5">
          {/* Mission & Vision */}
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-display text-base font-bold">Mission &amp; Vision</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Mission Heading</span>
                  <input
                    type="text"
                    value={draft.about.missionHeading}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, missionHeading: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Mission Statement</span>
                  <textarea
                    rows={4}
                    value={draft.about.missionText}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, missionText: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs leading-relaxed"
                  />
                </label>
              </div>

              <div className="space-y-2 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Vision Heading</span>
                  <input
                    type="text"
                    value={draft.about.visionHeading}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionHeading: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Vision Statement</span>
                  <textarea
                    rows={4}
                    value={draft.about.visionText}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: { ...prev.about, visionText: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs leading-relaxed"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Institutional Background & Pull Quote */}
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-display text-base font-bold">Who We Are &amp; Institutional Background</h3>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold opacity-75">Page Intro Subtitle</span>
              <textarea
                rows={2}
                value={draft.about.pageSubtitle}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    about: { ...prev.about, pageSubtitle: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold opacity-75">Background Paragraphs</span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: {
                        ...prev.about,
                        backgroundParagraphs: [...prev.about.backgroundParagraphs, ''],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#761D32] dark:text-[#F4A5B5]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Paragraph
                </button>
              </div>
              {draft.about.backgroundParagraphs.map((para, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <textarea
                    rows={3}
                    value={para}
                    onChange={(e) =>
                      updateDraft((prev) => {
                        const list = [...prev.about.backgroundParagraphs];
                        list[idx] = e.target.value;
                        return { ...prev, about: { ...prev.about, backgroundParagraphs: list } };
                      })
                    }
                    className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs leading-relaxed"
                  />
                  <button
                    type="button"
                    disabled={draft.about.backgroundParagraphs.length <= 1}
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        about: {
                          ...prev.about,
                          backgroundParagraphs: prev.about.backgroundParagraphs.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-2 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Editorial Pull Quote</span>
                <textarea
                  rows={2}
                  value={draft.about.pullQuote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: { ...prev.about, pullQuote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Closing Platform Note</span>
                <textarea
                  rows={2}
                  value={draft.about.closingNote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: { ...prev.about, closingNote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
            </div>
          </div>

          {/* Core Objectives */}
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Core Objectives</h3>
              <button
                type="button"
                onClick={() =>
                  updateDraft((prev) => ({
                    ...prev,
                    about: { ...prev.about, objectives: [...prev.about.objectives, 'New institutional objective'] },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#761D32] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Objective
              </button>
            </div>
            {draft.about.objectives.map((obj, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs font-mono opacity-60 w-6">0{idx + 1}</span>
                <input
                  type="text"
                  value={obj}
                  onChange={(e) =>
                    updateDraft((prev) => {
                      const list = [...prev.about.objectives];
                      list[idx] = e.target.value;
                      return { ...prev, about: { ...prev.about, objectives: list } };
                    })
                  }
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
                <button
                  type="button"
                  disabled={draft.about.objectives.length <= 1}
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: {
                        ...prev.about,
                        objectives: prev.about.objectives.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Operating Principles & FAQs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Operating Principles</h3>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: {
                        ...prev.about,
                        pillars: [
                          ...prev.about.pillars,
                          {
                            num: String(prev.about.pillars.length + 1).padStart(2, '0'),
                            title: 'New Principle',
                            desc: '',
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {draft.about.pillars.map((pillar, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pillar.num}
                      onChange={(e) =>
                        updateDraft((prev) => {
                          const list = [...prev.about.pillars];
                          list[idx] = { ...list[idx], num: e.target.value };
                          return { ...prev, about: { ...prev.about, pillars: list } };
                        })
                      }
                      className="w-12 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={pillar.title}
                      onChange={(e) =>
                        updateDraft((prev) => {
                          const list = [...prev.about.pillars];
                          list[idx] = { ...list[idx], title: e.target.value };
                          return { ...prev, about: { ...prev.about, pillars: list } };
                        })
                      }
                      className="flex-1 px-3 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                    />
                    <button
                      type="button"
                      disabled={draft.about.pillars.length <= 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          about: {
                            ...prev.about,
                            pillars: prev.about.pillars.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="p-1.5 text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={pillar.desc}
                    onChange={(e) =>
                      updateDraft((prev) => {
                        const list = [...prev.about.pillars];
                        list[idx] = { ...list[idx], desc: e.target.value };
                        return { ...prev, about: { ...prev.about, pillars: list } };
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Contact &amp; Help FAQs</h3>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: {
                        ...prev.about,
                        faqs: [...prev.about.faqs, { q: 'New Question?', a: 'Answer details...' }],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Contact Desk Intro Subtitle</span>
                <input
                  type="text"
                  value={draft.about.contactSubtitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      about: { ...prev.about, contactSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              {draft.about.faqs.map((faq, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) =>
                        updateDraft((prev) => {
                          const list = [...prev.about.faqs];
                          list[idx] = { ...list[idx], q: e.target.value };
                          return { ...prev, about: { ...prev.about, faqs: list } };
                        })
                      }
                      className="flex-1 px-3 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                    />
                    <button
                      type="button"
                      disabled={draft.about.faqs.length <= 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, faqs: prev.about.faqs.filter((_, i) => i !== idx) },
                        }))
                      }
                      className="p-1.5 text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) =>
                      updateDraft((prev) => {
                        const list = [...prev.about.faqs];
                        list[idx] = { ...list[idx], a: e.target.value };
                        return { ...prev, about: { ...prev.about, faqs: list } };
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ON-GOING PROJECTS */}
      {subTab === 'projects' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold">
                On-Going Projects ({draft.ongoingProjects.length})
              </h3>
              <p className="text-xs opacity-70">
                Edit project cards, images, categories, highlights, and call-to-action links displayed on the homepage.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextItem: OnGoingProjectItem = {
                  id: `proj-${Date.now()}`,
                  title: 'New Humanitarian Project',
                  category: 'Community Healthcare',
                  shortDescription: 'Brief project summary shown on the homepage card.',
                  fullOverview: 'Detailed description shown when visitors click View Details.',
                  location: 'SZMC & Bogura',
                  cadence: 'Active Year-Round',
                  highlights: ['100% voluntary student-led service'],
                  imageUrl: '',
                  relatedWorkId: 'voluntary-blood-donation',
                  actionLabel: 'Explore Program',
                  actionTab: 'our_works',
                };
                updateDraft((prev) => ({
                  ...prev,
                  ongoingProjects: [...prev.ongoingProjects, nextItem],
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Project
            </button>
          </div>

          {draft.ongoingProjects.map((project, idx) => {
            const updateProject = (patch: Partial<OnGoingProjectItem>) =>
              updateDraft((prev) => {
                const list = [...prev.ongoingProjects];
                list[idx] = { ...list[idx], ...patch };
                return { ...prev, ongoingProjects: list };
              });

            return (
              <div
                key={project.id}
                className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--bg-inset)]">
                      #{idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm">{project.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          ongoingProjects: moveItem(prev.ongoingProjects, idx, idx - 1),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.ongoingProjects.length - 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          ongoingProjects: moveItem(prev.ongoingProjects, idx, idx + 1),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={draft.ongoingProjects.length <= 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          ongoingProjects: prev.ongoingProjects.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <CmsImageField
                  label="Project Card Image (4:3)"
                  value={project.imageUrl}
                  aspectClass="w-32 h-24"
                  accessToken={accessToken}
                  onChange={(url) => updateProject({ imageUrl: url })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Project Title</span>
                    <input
                      type="text"
                      value={project.title}
                      onChange={(e) => updateProject({ title: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Category</span>
                    <input
                      type="text"
                      value={project.category}
                      onChange={(e) => updateProject({ category: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Location</span>
                    <input
                      type="text"
                      value={project.location}
                      onChange={(e) => updateProject({ location: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Schedule / Cadence</span>
                    <input
                      type="text"
                      value={project.cadence}
                      onChange={(e) => updateProject({ cadence: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Action Button Label</span>
                    <input
                      type="text"
                      value={project.actionLabel}
                      onChange={(e) => updateProject({ actionLabel: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Action Destination</span>
                    <select
                      value={project.actionTab}
                      onChange={(e) => updateProject({ actionTab: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    >
                      {ACTION_TAB_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Card Short Description</span>
                    <textarea
                      rows={3}
                      value={project.shortDescription}
                      onChange={(e) => updateProject({ shortDescription: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Full Overview (Modal)</span>
                    <textarea
                      rows={3}
                      value={project.fullOverview}
                      onChange={(e) => updateProject({ fullOverview: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Highlights (one per line)</span>
                    <textarea
                      rows={3}
                      value={project.highlights.join('\n')}
                      onChange={(e) =>
                        updateProject({
                          highlights: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: EVENTS & NEWS (BILINGUAL) */}
      {subTab === 'events_news' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold">
                Events &amp; News ({draft.eventsAndNews.length} Articles)
              </h3>
              <p className="text-xs opacity-70">
                Publish bilingual Bangla + English dispatches. The top 6 appear on the homepage; all appear in the Events &amp; News archive.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const today = new Date().toISOString().slice(0, 10);
                const nextEvent: EventNewsItem = {
                  id: `evt-${Date.now()}`,
                  category: 'Blood Drive',
                  date: today,
                  displayDate: new Date().toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }),
                  titleBn: 'নতুন সংবাদ বা ইভেন্টের শিরোনাম',
                  titleEn: 'New Event or News Headline',
                  summary: 'Short bilingual summary...',
                  venue: 'SZMC Campus, Bogura',
                  imageUrl: '',
                  paragraphs: ['Write the full article details here...'],
                };
                updateDraft((prev) => ({
                  ...prev,
                  eventsAndNews: [nextEvent, ...prev.eventsAndNews],
                }));
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Event / News
            </button>
          </div>

          {draft.eventsAndNews.map((item, idx) => {
            const updateItem = (patch: Partial<EventNewsItem>) =>
              updateDraft((prev) => {
                const list = [...prev.eventsAndNews];
                list[idx] = { ...list[idx], ...patch };
                return { ...prev, eventsAndNews: list };
              });

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--bg-inset)]">
                      #{idx + 1}
                    </span>
                    <span className="font-display font-bold text-sm truncate">{item.titleEn || item.titleBn}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          eventsAndNews: moveItem(prev.eventsAndNews, idx, idx - 1),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.eventsAndNews.length - 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          eventsAndNews: moveItem(prev.eventsAndNews, idx, idx + 1),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={draft.eventsAndNews.length <= 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          eventsAndNews: prev.eventsAndNews.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <CmsImageField
                  label="Event / News Thumbnail Image (4:3)"
                  value={item.imageUrl}
                  aspectClass="w-32 h-24"
                  accessToken={accessToken}
                  onChange={(url) => updateItem({ imageUrl: url })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Category</span>
                    <select
                      value={item.category}
                      onChange={(e) => updateItem({ category: e.target.value as EventNewsCategory })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    >
                      {EVENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Date (YYYY-MM-DD)</span>
                    <input
                      type="date"
                      value={item.date}
                      onChange={(e) => updateItem({ date: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Display Date Label</span>
                    <input
                      type="text"
                      value={item.displayDate}
                      onChange={(e) => updateItem({ displayDate: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Venue / Location</span>
                    <input
                      type="text"
                      value={item.venue}
                      onChange={(e) => updateItem({ venue: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">Bangla Title (বাংলা শিরোনাম)</span>
                    <input
                      type="text"
                      lang="bn"
                      value={item.titleBn}
                      onChange={(e) => updateItem({ titleBn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold opacity-75">English Title</span>
                    <input
                      type="text"
                      value={item.titleEn}
                      onChange={(e) => updateItem({ titleEn: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Article Paragraphs (separate paragraphs with a new line)</span>
                  <textarea
                    rows={4}
                    value={item.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      updateItem({
                        paragraphs: e.target.value
                          .split(/\n+/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs leading-relaxed"
                  />
                </label>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 6: DONATION CAMPAIGNS & HOMEPAGE HERO / BRANDING / HEADINGS */}
      {subTab === 'campaigns_home' && (
        <div className="space-y-6">
          {/* Hero, Brand & Helpline */}
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-display text-base font-bold">Hero Banner, Brand &amp; Unit Office Coordinates</h3>

            <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">Hero &amp; Counter Layout View</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Switch live between the Present view, Previous split-photo view, or the Alternate design slot (ready to build next).
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, heroViewVariant: 'centered' },
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    (draft.homepage.heroViewVariant ?? 'centered') === 'centered'
                      ? 'bg-[#D31D22] text-white'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                  }`}
                >
                  Present (Centered)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, heroViewVariant: 'editorial_split' },
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    draft.homepage.heroViewVariant === 'editorial_split'
                      ? 'bg-[#761D32] text-white'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                  }`}
                >
                  Previous (Split Photo)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, heroViewVariant: 'alternate_wave' },
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    draft.homepage.heroViewVariant === 'alternate_wave'
                      ? 'bg-[#BE123C] text-white'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                  }`}
                >
                  Alternate (Wave)
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">Official Unit Name &amp; Language</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Choose whether Bangla or English is displayed across the Hero and Footer, and edit either official name.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        homepage: { ...prev.homepage, unitNameLanguage: 'bn' },
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      (draft.homepage.unitNameLanguage ?? 'bn') === 'bn'
                        ? 'bg-[#D31D22] text-white'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                    }`}
                    style={{ fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif" }}
                  >
                    বাংলা
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((prev) => ({
                        ...prev,
                        homepage: { ...prev.homepage, unitNameLanguage: 'en' },
                      }))
                    }
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      draft.homepage.unitNameLanguage === 'en'
                        ? 'bg-[#761D32] text-white'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Unit Name (Bangla)</span>
                  <input
                    type="text"
                    maxLength={160}
                    value={draft.homepage.unitNameBn ?? DEFAULT_UNIT_NAME_BN}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        homepage: { ...prev.homepage, unitNameBn: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                    style={{ fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif" }}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold opacity-75">Unit Name (English)</span>
                  <input
                    type="text"
                    maxLength={160}
                    value={draft.homepage.unitNameEn ?? DEFAULT_UNIT_NAME_EN}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        homepage: { ...prev.homepage, unitNameEn: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                  />
                </label>
              </div>
            </div>

            <CmsImageField
              label="Homepage Hero Featured Photo"
              value={draft.homepage.heroImageUrl}
              aspectClass="w-36 h-28"
              accessToken={accessToken}
              onChange={(url) =>
                updateDraft((prev) => ({
                  ...prev,
                  homepage: { ...prev.homepage, heroImageUrl: url },
                }))
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Hero Headline</span>
                <input
                  type="text"
                  value={settingsDraft.heroHeadline}
                  onChange={(e) => updateSettingsDraft('heroHeadline', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Hero Crimson Highlight</span>
                <input
                  type="text"
                  value={settingsDraft.heroHighlight}
                  onChange={(e) => updateSettingsDraft('heroHighlight', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Institutional Trust Note</span>
                <input
                  type="text"
                  value={draft.homepage.heroTrustNote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, heroTrustNote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold opacity-75">Hero Subheadline</span>
              <textarea
                rows={2}
                value={settingsDraft.heroSubheadline}
                onChange={(e) => updateSettingsDraft('heroSubheadline', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Organization Brand Name</span>
                <input
                  type="text"
                  value={settingsDraft.brandName}
                  onChange={(e) => updateSettingsDraft('brandName', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Brand Subtext</span>
                <input
                  type="text"
                  value={settingsDraft.brandSubtext}
                  onChange={(e) => updateSettingsDraft('brandSubtext', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">24/7 Helpline Phone</span>
                <input
                  type="text"
                  value={settingsDraft.helplinePhone}
                  onChange={(e) => updateSettingsDraft('helplinePhone', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Official Email</span>
                <input
                  type="text"
                  value={settingsDraft.helplineEmail}
                  onChange={(e) => updateSettingsDraft('helplineEmail', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Campus Office Address</span>
                <input
                  type="text"
                  value={settingsDraft.helplineAddress}
                  onChange={(e) => updateSettingsDraft('helplineAddress', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Footer Tagline</span>
                <input
                  type="text"
                  value={settingsDraft.footerTagline}
                  onChange={(e) => updateSettingsDraft('footerTagline', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
            </div>
          </div>

          {/* Donation Campaigns */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold">
                  Humanitarian / Donation Campaigns ({draft.donationCampaigns.length})
                </h3>
                <p className="text-xs opacity-70">
                  Manage campaign cards, photos, impact notes, and coverage lists displayed on the homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextCamp: DonationCampaignItem = {
                    id: `camp-${Date.now()}`,
                    title: 'New Humanitarian Campaign',
                    subtitle: 'Community Support Drive',
                    impactNote: 'Direct transparent support coordinated by Sondhani SZMC.',
                    description: 'Describe how contributions help patients and families.',
                    whatSupportCovers: ['Essential supplies & field coordination'],
                    inKindAccepted: 'Coordinate drop-off with our SZMC campus desk.',
                    imageUrl: '',
                    accentTone: 'crimson',
                  };
                  updateDraft((prev) => ({
                    ...prev,
                    donationCampaigns: [...prev.donationCampaigns, nextCamp],
                  }));
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#761D32] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" /> Add Campaign
              </button>
            </div>

            {draft.donationCampaigns.map((camp, idx) => {
              const updateCamp = (patch: Partial<DonationCampaignItem>) =>
                updateDraft((prev) => {
                  const list = [...prev.donationCampaigns];
                  list[idx] = { ...list[idx], ...patch };
                  return { ...prev, donationCampaigns: list };
                });

              return (
                <div
                  key={camp.id}
                  className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                    <span className="font-display font-bold text-sm">
                      #{idx + 1} · {camp.title}
                    </span>
                    <button
                      type="button"
                      disabled={draft.donationCampaigns.length <= 1}
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          donationCampaigns: prev.donationCampaigns.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <CmsImageField
                    label="Campaign Card Photo"
                    value={camp.imageUrl}
                    aspectClass="w-32 h-24"
                    accessToken={accessToken}
                    onChange={(url) => updateCamp({ imageUrl: url })}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">Campaign Title</span>
                      <input
                        type="text"
                        value={camp.title}
                        onChange={(e) => updateCamp({ title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">Subtitle</span>
                      <input
                        type="text"
                        value={camp.subtitle}
                        onChange={(e) => updateCamp({ subtitle: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">Accent Theme</span>
                      <select
                        value={camp.accentTone}
                        onChange={(e) =>
                          updateCamp({ accentTone: e.target.value === 'emerald' ? 'emerald' : 'crimson' })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      >
                        <option value="crimson">Crimson Red</option>
                        <option value="emerald">Medical Emerald</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">Card Impact Note</span>
                      <input
                        type="text"
                        value={camp.impactNote}
                        onChange={(e) => updateCamp({ impactNote: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">In-Kind Items Accepted</span>
                      <input
                        type="text"
                        value={camp.inKindAccepted}
                        onChange={(e) => updateCamp({ inKindAccepted: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">Full Campaign Description</span>
                      <textarea
                        rows={3}
                        value={camp.description}
                        onChange={(e) => updateCamp({ description: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold opacity-75">What Support Covers (one per line)</span>
                      <textarea
                        rows={3}
                        value={camp.whatSupportCovers.join('\n')}
                        onChange={(e) =>
                          updateCamp({
                            whatSupportCovers: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Journey Steps & Section Headings */}
          <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
            <h3 className="font-display text-base font-bold">How Sondhani Works &amp; Homepage Section Headings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Journey Eyebrow</span>
                <input
                  type="text"
                  value={draft.homepage.journeyEyebrow}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, journeyEyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Journey Title</span>
                <input
                  type="text"
                  value={draft.homepage.journeyTitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, journeyTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Journey Quote</span>
                <input
                  type="text"
                  value={draft.homepage.journeyQuote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, journeyQuote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {draft.homepage.journeySteps.map((step, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1.5">
                  <span className="text-[10px] font-mono font-bold opacity-60">Step {step.num}</span>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      updateDraft((prev) => {
                        const steps = [...prev.homepage.journeySteps];
                        steps[idx] = { ...steps[idx], title: e.target.value };
                        return { ...prev, homepage: { ...prev.homepage, journeySteps: steps } };
                      })
                    }
                    className="w-full px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={step.desc}
                    onChange={(e) =>
                      updateDraft((prev) => {
                        const steps = [...prev.homepage.journeySteps];
                        steps[idx] = { ...steps[idx], desc: e.target.value };
                        return { ...prev, homepage: { ...prev.homepage, journeySteps: steps } };
                      })
                    }
                    className="w-full px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px]"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Community Section Title</span>
                <input
                  type="text"
                  value={draft.homepage.communityTitle}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, communityTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Notice Board Heading</span>
                <input
                  type="text"
                  value={draft.homepage.noticeHeading}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, noticeHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">On-Going Projects Heading</span>
                <input
                  type="text"
                  value={draft.homepage.projectsHeading}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, projectsHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold opacity-75">Events &amp; News Heading</span>
                <input
                  type="text"
                  value={draft.homepage.eventsHeading}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      homepage: { ...prev.homepage, eventsHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
