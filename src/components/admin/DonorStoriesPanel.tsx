import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Droplet,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Link2,
  Loader2,
  Pencil,
  Play,
  Plus,
  Rss,
  Share2,
  Star,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import type { CommunityPost, Donor } from '../../types';
import {
  buildFacebookSharerUrl,
  buildStoryShareUrl,
  formatCompactCount,
  getSafeYouTubeWatchUrl,
  isSafeThumbnailUrl,
  isValidVideoDuration,
  normalizeVideoCategory,
  parseYouTubeUrl,
  VIDEO_OVERLAY_ACCENTS,
  VIDEO_STORY_CATEGORIES,
  type VideoOverlayAccent,
} from '../../utils/youtubeUtils';
import {
  FEATURED_DONOR_DEFAULT_PORTRAIT,
  resolveStoryThumbnailMeta,
} from '../../data/donorStoriesDefaults';
import { VideoStoryModal, VideoThumbnail } from '../community/SondhaniOriginalsSection';

export interface VideoStoryPayload {
  videoUrl: string;
  videoTitle: string;
  videoDonorName: string;
  videoDonorBatch: string;
  videoCategory: string;
  videoDuration?: string;
  videoSeriesLabel?: string;
  content: string;
  imageUrl?: string;
  overlayLine1?: string;
  overlayLine2?: string;
  overlayAccent?: VideoOverlayAccent;
  showOverlayText?: boolean;
  featuredDonorId?: string;
  featuredQuote?: string;
  featuredPortraitUrl?: string;
  featuredDonationLabel?: string;
  featuredCtaLabel?: string;
  isFeaturedStory: boolean;
  isPublished: boolean;
  showInFeed: boolean;
}

interface DonorStoriesPanelProps {
  posts: CommunityPost[];
  donors?: Donor[];
  accessToken?: string | null;
  onCreateVideoStory: (payload: VideoStoryPayload) => Promise<{ ok: boolean; error?: string }>;
  onUpdateVideoStory: (
    id: string,
    payload: Partial<VideoStoryPayload>
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteVideoStory: (id: string) => Promise<{ ok: boolean; error?: string }>;
  onNotify?: (msg: string) => void;
}

const EMPTY_FORM: VideoStoryPayload = {
  videoUrl: '',
  videoTitle: '',
  videoDonorName: '',
  videoDonorBatch: '',
  videoCategory: VIDEO_STORY_CATEGORIES[0],
  videoDuration: '',
  videoSeriesLabel: 'Donor Story',
  content: '',
  imageUrl: '',
  overlayLine1: '',
  overlayLine2: '',
  overlayAccent: 'red',
  showOverlayText: true,
  featuredDonorId: '',
  featuredQuote: '',
  featuredPortraitUrl: '',
  featuredDonationLabel: '',
  featuredCtaLabel: 'Watch His Story',
  isFeaturedStory: false,
  isPublished: true,
  showInFeed: true,
};

export const DonorStoriesPanel: React.FC<DonorStoriesPanelProps> = ({
  posts,
  donors = [],
  accessToken,
  onCreateVideoStory,
  onUpdateVideoStory,
  onDeleteVideoStory,
  onNotify,
}) => {
  const [form, setForm] = useState<VideoStoryPayload>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'imageUrl' | 'featuredPortraitUrl' | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewStory, setPreviewStory] = useState<CommunityPost | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [donorSearch, setDonorSearch] = useState('');
  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const portraitInputRef = useRef<HTMLInputElement | null>(null);

  const stories = useMemo(
    () => posts.filter((p) => p.postType === 'video_story'),
    [posts]
  );

  const filteredStories = useMemo(() => {
    if (filterStatus === 'published') return stories.filter((s) => s.isPublished !== false);
    if (filterStatus === 'draft') return stories.filter((s) => s.isPublished === false);
    return stories;
  }, [stories, filterStatus]);

  const stats = useMemo(() => {
    const published = stories.filter((s) => s.isPublished !== false).length;
    const drafts = stories.length - published;
    const totalViews = stories.reduce((sum, s) => sum + Math.max(0, Number(s.viewsCount ?? 0)), 0);
    const totalLikes = stories.reduce((sum, s) => sum + Math.max(0, Number(s.likesCount ?? 0)), 0);
    return { total: stories.length, published, drafts, totalViews, totalLikes };
  }, [stories]);

  const parsedPreview = useMemo(() => parseYouTubeUrl(form.videoUrl), [form.videoUrl]);

  const matchingDonors = useMemo(() => {
    const q = donorSearch.trim().toLowerCase();
    const list = donors.filter((d) => {
      if (!q) return true;
      return `${d.fullName} ${d.batch} ${d.bloodGroup}`.toLowerCase().includes(q);
    });
    return list.slice(0, 12);
  }, [donors, donorSearch]);

  const linkedDonor = useMemo(
    () => (form.featuredDonorId ? donors.find((d) => d.id === form.featuredDonorId) : undefined),
    [donors, form.featuredDonorId]
  );

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setDonorSearch('');
    setEditingId(null);
    setFormError(null);
    setShowForm(false);
  };

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      isFeaturedStory: stories.length === 0,
    });
    setDonorSearch('');
    setEditingId(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (story: CommunityPost) => {
    setForm({
      videoUrl: story.videoUrl || '',
      videoTitle: story.videoTitle || '',
      videoDonorName: story.videoDonorName || '',
      videoDonorBatch: story.videoDonorBatch || '',
      videoCategory: normalizeVideoCategory(story.videoCategory),
      videoDuration: story.videoDuration || '',
      videoSeriesLabel: story.videoSeriesLabel || 'Donor Story',
      content: story.content || '',
      imageUrl: story.imageUrl || '',
      overlayLine1: story.overlayLine1 || '',
      overlayLine2: story.overlayLine2 || '',
      overlayAccent: story.overlayAccent || 'red',
      showOverlayText: story.showOverlayText !== false,
      featuredDonorId: story.featuredDonorId || '',
      featuredQuote: story.featuredQuote || '',
      featuredPortraitUrl: story.featuredPortraitUrl || '',
      featuredDonationLabel: story.featuredDonationLabel || '',
      featuredCtaLabel: story.featuredCtaLabel || 'Watch His Story',
      isFeaturedStory: Boolean(story.isFeaturedStory),
      isPublished: story.isPublished !== false,
      showInFeed: story.showInFeed !== false,
    });
    setDonorSearch('');
    setEditingId(story.id);
    setFormError(null);
    setShowForm(true);
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'imageUrl' | 'featuredPortraitUrl'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setFormError('Image must be JPG, PNG, WebP, or GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be under 5 MB.');
      return;
    }

    setUploadingField(field);
    setFormError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/uploads/image', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ purpose: 'community', dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'Image upload failed.');
      }
      setForm((prev) => ({ ...prev, [field]: data.url }));
      onNotify?.(field === 'imageUrl' ? 'Custom thumbnail uploaded.' : 'Featured portrait uploaded.');
    } catch (err: any) {
      setFormError(err?.message || 'Unable to upload image.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSelectDonor = (donor: Donor) => {
    setForm((prev) => ({
      ...prev,
      featuredDonorId: donor.id,
      videoDonorName: prev.videoDonorName || donor.fullName,
      videoDonorBatch: prev.videoDonorBatch || donor.batch,
      featuredDonationLabel: prev.featuredDonationLabel || `${donor.donationCount}+`,
    }));
    setDonorSearch('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!parsedPreview) {
      setFormError('Enter a valid YouTube video URL (youtube.com/watch?v=... or youtu.be/...).');
      return;
    }
    if (!form.videoTitle.trim()) {
      setFormError('Video title is required.');
      return;
    }
    if (!form.videoDonorName.trim()) {
      setFormError('Speaker / donor name is required.');
      return;
    }
    if (form.videoDuration?.trim() && !isValidVideoDuration(form.videoDuration)) {
      setFormError('Duration must use MM:SS or H:MM:SS format (e.g., 12:34).');
      return;
    }
    if (form.imageUrl?.trim() && !isSafeThumbnailUrl(form.imageUrl)) {
      setFormError('Custom thumbnail must use an HTTPS URL or an uploaded image.');
      return;
    }
    if (form.featuredPortraitUrl?.trim() && !isSafeThumbnailUrl(form.featuredPortraitUrl)) {
      setFormError('Featured portrait must use an HTTPS URL or an uploaded image.');
      return;
    }

    setSaving(true);
    try {
      const payload: VideoStoryPayload = {
        ...form,
        videoUrl: parsedPreview.canonicalUrl,
        videoTitle: form.videoTitle.trim(),
        videoDonorName: form.videoDonorName.trim(),
        videoDonorBatch: form.videoDonorBatch.trim() || 'SZMC Donor',
        videoCategory: normalizeVideoCategory(form.videoCategory),
        videoDuration: form.videoDuration?.trim() || '',
        videoSeriesLabel: form.videoSeriesLabel?.trim() || '',
        content: form.content.trim(),
        imageUrl: form.imageUrl?.trim() || '',
        overlayLine1: form.overlayLine1?.trim() || '',
        overlayLine2: form.overlayLine2?.trim() || '',
        overlayAccent: form.overlayAccent || 'red',
        showOverlayText: form.showOverlayText !== false,
        featuredDonorId: form.featuredDonorId?.trim() || '',
        featuredQuote: form.featuredQuote?.trim() || '',
        featuredPortraitUrl: form.featuredPortraitUrl?.trim() || '',
        featuredDonationLabel: form.featuredDonationLabel?.trim() || '',
        featuredCtaLabel: form.featuredCtaLabel?.trim() || '',
      };

      const result = editingId
        ? await onUpdateVideoStory(editingId, payload)
        : await onCreateVideoStory(payload);

      if (!result.ok) {
        setFormError(result.error || 'Could not save donor video story.');
        return;
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: Partial<VideoStoryPayload>) => {
    setBusyId(id);
    try {
      await onUpdateVideoStory(id, patch);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await onDeleteVideoStory(id);
      if (res.ok) setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const previewFeaturedName =
    linkedDonor?.fullName || form.videoDonorName.trim() || 'Dr. Tanim Ahmed';
  const previewFeaturedBatch =
    linkedDonor?.batch || form.videoDonorBatch.trim() || 'MBBS Batch 60';
  const previewFeaturedPortrait =
    (form.featuredPortraitUrl?.trim() && isSafeThumbnailUrl(form.featuredPortraitUrl)
      ? form.featuredPortraitUrl.trim()
      : undefined) ||
    linkedDonor?.avatarUrl ||
    FEATURED_DONOR_DEFAULT_PORTRAIT;
  const previewFeaturedDonations =
    form.featuredDonationLabel?.trim() ||
    (linkedDonor ? `${linkedDonor.donationCount}+` : '12+');
  const previewFeaturedQuote =
    form.featuredQuote?.trim() || 'রক্তদান শুধু দান নয়, এটা মানবতার দায়িত্ব।';
  const previewFeaturedCta = form.featuredCtaLabel?.trim() || 'Watch His Story';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400">
            <Clapperboard className="w-4 h-4" />
            <span>Sondhani Originals · Donor Stories Showcase</span>
          </div>
          <h2 className="text-lg font-bold text-white">Donor Video Stories Manager</h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            Manage YouTube video stories, thumbnail brush overlays, optional durations, and the Featured Donor glass hero card.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B92F45] hover:bg-[#9E2236] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Video Story</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Published', value: stats.published, tone: 'text-emerald-400' },
          { label: 'Drafts', value: stats.drafts, tone: 'text-amber-400' },
          { label: 'Total Views', value: formatCompactCount(stats.totalViews), tone: 'text-sky-300' },
          { label: 'Total Likes', value: formatCompactCount(stats.totalLikes), tone: 'text-rose-400' },
        ].map((item) => (
          <div
            key={item.label}
            className="p-4 rounded-2xl bg-[#181923] border border-white/10 space-y-1"
          >
            <p className="text-[11px] font-medium text-slate-400">{item.label}</p>
            <p className={`text-2xl font-bold tabular-nums ${item.tone}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Create / Edit Story Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[#181923] border border-rose-500/30 p-5 space-y-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white">
                {editingId ? 'Edit Donor Video Story' : 'Add New Donor Video Story'}
              </h3>
              <p className="text-[11px] text-slate-400">
                Paste a YouTube watch, share, or Shorts link. Optional fields can be cleared anytime by emptying them.
              </p>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">
            {/* Left Fields */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-rose-400" />
                  YouTube Video URL *
                </label>
                <input
                  type="url"
                  required
                  value={form.videoUrl}
                  onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                />
                {form.videoUrl.trim() && (
                  <p className={`text-[11px] ${parsedPreview ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {parsedPreview
                      ? `Valid YouTube link detected · Video ID: ${parsedPreview.videoId}`
                      : 'Please enter a standard youtube.com or youtu.be video link.'}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px_110px] gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Video Title *</label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={form.videoTitle}
                    onChange={(e) => setForm((p) => ({ ...p, videoTitle: e.target.value }))}
                    placeholder="Blood Donation is a Habit"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Series Suffix</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={form.videoSeriesLabel || ''}
                    onChange={(e) => setForm((p) => ({ ...p, videoSeriesLabel: e.target.value }))}
                    placeholder="Donor Story"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Duration</label>
                  <input
                    type="text"
                    maxLength={12}
                    value={form.videoDuration || ''}
                    onChange={(e) => setForm((p) => ({ ...p, videoDuration: e.target.value }))}
                    placeholder="12:34"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white tabular-nums placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Speaker / Donor Name *</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={form.videoDonorName}
                    onChange={(e) => setForm((p) => ({ ...p, videoDonorName: e.target.value }))}
                    placeholder="Dr. Saifur Rahman"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Verified Batch</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={form.videoDonorBatch}
                    onChange={(e) => setForm((p) => ({ ...p, videoDonorBatch: e.target.value }))}
                    placeholder="MBBS Batch 59"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Category</label>
                  <select
                    value={form.videoCategory}
                    onChange={(e) => setForm((p) => ({ ...p, videoCategory: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    {VIDEO_STORY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-200">
                  Community Caption / Summary
                </label>
                <textarea
                  rows={2}
                  maxLength={1200}
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                  placeholder="Optional story description shown in the modal and Community feed..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* Thumbnail & Brush Overlay */}
              <div className="rounded-xl bg-[#111218] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                    Custom Thumbnail & Script Overlay
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.showOverlayText !== false}
                      onChange={(e) => setForm((p) => ({ ...p, showOverlayText: e.target.checked }))}
                      className="accent-rose-500"
                    />
                    Show overlay text
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={form.imageUrl || ''}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="HTTPS image URL or upload (defaults to YouTube/starter frame)"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <input
                    ref={thumbInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleUploadImage(e, 'imageUrl')}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === 'imageUrl'}
                    onClick={() => thumbInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {uploadingField === 'imageUrl' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Upload</span>
                  </button>
                  {form.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                      className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-rose-300 hover:bg-white/5 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_120px] gap-2.5">
                  <input
                    type="text"
                    maxLength={48}
                    value={form.overlayLine1 || ''}
                    onChange={(e) => setForm((p) => ({ ...p, overlayLine1: e.target.value }))}
                    placeholder="Overlay line 1 (e.g., Blood Donation)"
                    className="px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <input
                    type="text"
                    maxLength={48}
                    value={form.overlayLine2 || ''}
                    onChange={(e) => setForm((p) => ({ ...p, overlayLine2: e.target.value }))}
                    placeholder="Overlay line 2 (e.g., is a Habit)"
                    className="px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <select
                    value={form.overlayAccent || 'red'}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, overlayAccent: e.target.value as VideoOverlayAccent }))
                    }
                    className="px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white capitalize focus:outline-none focus:border-rose-500"
                  >
                    {VIDEO_OVERLAY_ACCENTS.map((accent) => (
                      <option key={accent} value={accent} className="capitalize">
                        {accent} accent
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Linked Featured Donor Spotlight Config */}
              <div className="rounded-xl bg-[#111218] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-rose-400" />
                    Hero Featured Donor Card (Optional Overrides)
                  </label>
                  {linkedDonor && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, featuredDonorId: '' }))}
                      className="text-[11px] text-rose-300 hover:underline cursor-pointer"
                    >
                      Unlink {linkedDonor.fullName}
                    </button>
                  )}
                </div>

                {/* Searchable Donor Picker */}
                {donors.length > 0 && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={donorSearch}
                      onChange={(e) => setDonorSearch(e.target.value)}
                      placeholder={
                        linkedDonor
                          ? `Linked to ${linkedDonor.fullName} (${linkedDonor.batch}, ${linkedDonor.donationCount} donations) — search to change`
                          : 'Search existing donor profile to link avatar, batch & donation count...'
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                    />
                    {donorSearch.trim() && (
                      <div className="max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#181923] divide-y divide-white/5">
                        {matchingDonors.length === 0 ? (
                          <p className="px-3 py-2 text-[11px] text-slate-400">No matching donors found.</p>
                        ) : (
                          matchingDonors.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => handleSelectDonor(d)}
                              className="w-full text-left px-3 py-2 hover:bg-white/10 flex items-center justify-between text-xs text-slate-200 cursor-pointer"
                            >
                              <span className="truncate font-medium">
                                {d.fullName}{' '}
                                <span className="text-slate-400 font-normal">· {d.batch}</span>
                              </span>
                              <span className="text-[11px] text-rose-300 tabular-nums shrink-0 ml-2">
                                {d.bloodGroup} · {d.donationCount}x
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    maxLength={24}
                    value={form.featuredDonationLabel || ''}
                    onChange={(e) => setForm((p) => ({ ...p, featuredDonationLabel: e.target.value }))}
                    placeholder="Donation badge override (e.g., 12+)"
                    className="px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={form.featuredCtaLabel || ''}
                    onChange={(e) => setForm((p) => ({ ...p, featuredCtaLabel: e.target.value }))}
                    placeholder="CTA button label (e.g., Watch His Story)"
                    className="px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <input
                  type="text"
                  maxLength={260}
                  value={form.featuredQuote || ''}
                  onChange={(e) => setForm((p) => ({ ...p, featuredQuote: e.target.value }))}
                  placeholder="Featured quote (e.g., রক্তদান শুধু দান নয়, এটা মানবতার দায়িত্ব।)"
                  className="w-full px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={form.featuredPortraitUrl || ''}
                    onChange={(e) => setForm((p) => ({ ...p, featuredPortraitUrl: e.target.value }))}
                    placeholder="Vertical portrait override URL (HTTPS or upload)"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#181923] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <input
                    ref={portraitInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleUploadImage(e, 'featuredPortraitUrl')}
                  />
                  <button
                    type="button"
                    disabled={uploadingField === 'featuredPortraitUrl'}
                    onClick={() => portraitInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {uploadingField === 'featuredPortraitUrl' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Portrait</span>
                  </button>
                  {form.featuredPortraitUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, featuredPortraitUrl: '' }))}
                      className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-rose-300 hover:bg-white/5 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Publishing Options */}
              <div className="flex flex-wrap gap-3 pt-1">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#111218] border border-white/10 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                    className="accent-emerald-500"
                  />
                  <span>Publish immediately</span>
                </label>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#111218] border border-white/10 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeaturedStory}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isFeaturedStory: e.target.checked }))
                    }
                    className="accent-rose-500"
                  />
                  <span>Featured on Hero Spotlight</span>
                </label>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#111218] border border-white/10 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showInFeed}
                    onChange={(e) => setForm((p) => ({ ...p, showInFeed: e.target.checked }))}
                    className="accent-violet-500"
                  />
                  <span>Also show in Community Feed</span>
                </label>
              </div>
            </div>

            {/* Right Dual Live Preview */}
            <div className="space-y-4">
              {/* Video Grid Card Preview */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Grid Card Preview
                </p>
                <div className="rounded-[14px] overflow-hidden border border-white/10 bg-white text-[#14121B]">
                  <div className="relative aspect-video w-full">
                    <VideoThumbnail
                      customThumbnailUrl={form.imageUrl?.trim() || undefined}
                      videoId={parsedPreview?.videoId}
                      title={form.videoTitle || 'Preview Title'}
                      overlayLine1={form.overlayLine1}
                      overlayLine2={form.overlayLine2}
                      overlayAccent={form.overlayAccent}
                      showOverlayText={form.showOverlayText}
                      duration={form.videoDuration}
                      className="w-full h-full"
                    />
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                      <span className="w-11 h-11 rounded-full bg-black/55 border border-white/25 text-white flex items-center justify-center">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </span>
                    </span>
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="text-xs font-bold line-clamp-1">
                      {form.videoTitle || 'Your Video Story Title'}
                      {form.videoSeriesLabel && (
                        <span className="font-normal text-slate-400"> | {form.videoSeriesLabel}</span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {form.videoDonorName || 'Donor Name'} • {form.videoDonorBatch || 'SZMC Batch'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hero Featured Donor Glass Card Preview */}
              {form.isFeaturedStory && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                    Hero Featured Donor Card Preview
                  </p>
                  <div className="relative rounded-[18px] bg-gradient-to-br from-[#3C0A15] to-[#6D2234] p-3.5 pt-6 border border-white/20">
                    <span className="absolute -top-2.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#B91026] text-white text-[10px] font-bold px-2.5 py-1 shadow">
                      <Star className="w-2.5 h-2.5 fill-white" />
                      Featured Donor
                    </span>
                    <div className="flex items-stretch gap-3">
                      <img
                        src={previewFeaturedPortrait}
                        alt={previewFeaturedName}
                        className="w-[82px] h-[112px] rounded-[10px] object-cover object-top border border-white/20 shrink-0"
                      />
                      <div className="min-w-0 flex-1 flex flex-col justify-between text-white text-[11px]">
                        <div>
                          <p className="font-bold text-[13px] leading-tight truncate">{previewFeaturedName}</p>
                          <p className="text-white/75 text-[10px]">{previewFeaturedBatch}</p>
                          <p className="flex items-center gap-1 mt-1 font-extrabold text-xs tabular-nums">
                            <Droplet className="w-3 h-3 fill-[#E11D48] text-[#E11D48]" />
                            {previewFeaturedDonations} Donations
                          </p>
                        </div>
                        <p className="font-serif italic text-[10.5px] leading-snug text-white/90 line-clamp-2 my-1">
                          “{previewFeaturedQuote}”
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white text-[#1E0A0F] font-bold text-[10px] px-2.5 py-1 w-fit">
                          {previewFeaturedCta}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Status:{' '}
                <span className={form.isPublished ? 'text-emerald-400' : 'text-amber-400'}>
                  {form.isPublished ? 'Published' : 'Draft (hidden from public)'}
                </span>
                {form.isFeaturedStory ? ' · Featured' : ''}
                {form.showInFeed ? ' · In Feed' : ' · Gallery & Shelf Only'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#B92F45] hover:bg-[#9E2236] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingId ? 'Save Changes' : 'Save Video Story'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#181923] border border-white/10">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === status
                  ? 'bg-white/12 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status === 'all'
                ? `All (${stories.length})`
                : status === 'published'
                ? `Published (${stats.published})`
                : `Drafts (${stats.drafts})`}
            </button>
          ))}
        </div>
      </div>

      {/* Stories List */}
      {filteredStories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#181923] p-10 text-center space-y-3">
          <Clapperboard className="w-8 h-8 text-rose-400/70 mx-auto" />
          <p className="text-sm font-semibold text-white">No donor video stories here yet</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Click &ldquo;Add Video Story&rdquo; to attach a YouTube donor interview to Donor Stories and Sondhani Originals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStories.map((story) => {
            const isPub = story.isPublished !== false;
            const inFeed = story.showInFeed !== false;
            const isBusy = busyId === story.id;
            const watchUrl = getSafeYouTubeWatchUrl(story.videoId, story.videoUrl);
            const thumbMeta = resolveStoryThumbnailMeta(story);

            return (
              <article
                key={story.id}
                className="rounded-2xl bg-[#181923] border border-white/10 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video w-full bg-[#111218]">
                  <VideoThumbnail
                    customThumbnailUrl={thumbMeta.src}
                    videoId={story.videoId}
                    title={story.videoTitle || 'Donor Story'}
                    objectPosition={thumbMeta.objectPosition}
                    mirrorX={thumbMeta.mirrorX}
                    overlayLine1={story.overlayLine1}
                    overlayLine2={story.overlayLine2}
                    overlayAccent={story.overlayAccent}
                    showOverlayText={story.showOverlayText}
                    duration={story.videoDuration}
                    className="w-full h-full"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewStory(story)}
                    className="absolute inset-0 flex items-center justify-center group cursor-pointer z-10"
                    aria-label={`Preview ${story.videoTitle || 'video story'}`}
                  >
                    <span className="w-12 h-12 rounded-full bg-black/55 border border-white/25 group-hover:bg-[#B91026] text-white flex items-center justify-center shadow-lg transition-all group-hover:scale-110">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </button>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-white leading-snug line-clamp-1">
                        {story.videoTitle || 'Untitled Video Story'}
                        {story.videoSeriesLabel && (
                          <span className="font-normal text-slate-400"> | {story.videoSeriesLabel}</span>
                        )}
                      </h4>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0 inline-flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {formatCompactCount(story.viewsCount)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {formatCompactCount(story.likesCount)}
                        </span>
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200">
                      {story.videoDonorName || story.authorName}{' '}
                      <span className="font-normal text-slate-400">
                        · {story.videoDonorBatch || story.authorBatch} ·{' '}
                        {normalizeVideoCategory(story.videoCategory)}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 line-clamp-2">{story.content}</p>
                  </div>

                  {/* Quick Toggles */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleQuickPatch(story.id, { isPublished: !isPub })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        isPub
                          ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                      }`}
                    >
                      {isPub ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{isPub ? 'Published' : 'Draft'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleQuickPatch(story.id, { isFeaturedStory: !story.isFeaturedStory })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        story.isFeaturedStory
                          ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${story.isFeaturedStory ? 'fill-current' : ''}`} />
                      <span>{story.isFeaturedStory ? 'Featured' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleQuickPatch(story.id, { showInFeed: !inFeed })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        inFeed
                          ? 'bg-violet-500/20 text-violet-300 hover:bg-violet-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Rss className="w-3 h-3" />
                      <span>{inFeed ? 'In Feed' : 'Shelf Only'}</span>
                    </button>

                    <div className="ml-auto flex items-center gap-1">
                      {isPub && (
                        <a
                          href={buildFacebookSharerUrl(
                            buildStoryShareUrl(
                              typeof window !== 'undefined'
                                ? window.location.origin
                                : 'https://sondhani.org',
                              story.id
                            )
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-[#6EA8FE] hover:text-white hover:bg-[#1877F2]/80 transition-colors"
                          title="Share on Facebook"
                          aria-label="Share on Facebook"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {watchUrl && (
                        <a
                          href={watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                          title="Open on YouTube"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(story)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                        title="Edit video story"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === story.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleConfirmDelete(story.id)}
                            className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-1 rounded-lg bg-white/10 text-slate-300 text-[10.5px] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          title="Delete video story"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      <VideoStoryModal story={previewStory} onClose={() => setPreviewStory(null)} />
    </div>
  );
};
