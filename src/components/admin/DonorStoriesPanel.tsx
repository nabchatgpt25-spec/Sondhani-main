import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Loader2,
  Pencil,
  Play,
  Plus,
  Rss,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CommunityPost } from '../../types';
import {
  getSafeYouTubeWatchUrl,
  parseYouTubeUrl,
  VIDEO_STORY_CATEGORIES,
} from '../../utils/youtubeUtils';
import { VideoStoryModal, VideoThumbnail } from '../community/SondhaniOriginalsSection';

export interface VideoStoryPayload {
  videoUrl: string;
  videoTitle: string;
  videoDonorName: string;
  videoDonorBatch: string;
  videoCategory: string;
  content: string;
  imageUrl?: string;
  isFeaturedStory: boolean;
  isPublished: boolean;
  showInFeed: boolean;
}

interface DonorStoriesPanelProps {
  posts: CommunityPost[];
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
  content: '',
  imageUrl: '',
  isFeaturedStory: false,
  isPublished: true,
  showInFeed: true,
};

export const DonorStoriesPanel: React.FC<DonorStoriesPanelProps> = ({
  posts,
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
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewStory, setPreviewStory] = useState<CommunityPost | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
    const featured = stories.filter((s) => s.isFeaturedStory && s.isPublished !== false).length;
    const inFeed = stories.filter((s) => s.isPublished !== false && s.showInFeed !== false).length;
    return { total: stories.length, published, drafts, featured, inFeed };
  }, [stories]);

  const parsedPreview = useMemo(() => parseYouTubeUrl(form.videoUrl), [form.videoUrl]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormError(null);
    setShowForm(false);
  };

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      isFeaturedStory: stories.length === 0,
    });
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
      videoCategory: story.videoCategory || VIDEO_STORY_CATEGORIES[0],
      content: story.content || '',
      imageUrl: story.imageUrl || '',
      isFeaturedStory: Boolean(story.isFeaturedStory),
      isPublished: story.isPublished !== false,
      showInFeed: story.showInFeed !== false,
    });
    setEditingId(story.id);
    setFormError(null);
    setShowForm(true);
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setFormError('Thumbnail must be a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Thumbnail image must be under 5 MB.');
      return;
    }

    setUploadingThumb(true);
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
        throw new Error(data?.error || 'Thumbnail upload failed.');
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
      onNotify?.('Custom thumbnail uploaded.');
    } catch (err: any) {
      setFormError(err?.message || 'Unable to upload custom thumbnail.');
    } finally {
      setUploadingThumb(false);
    }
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
      setFormError('Featured donor name is required.');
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
        content: form.content.trim(),
        imageUrl: form.imageUrl?.trim() || '',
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

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400">
            <Clapperboard className="w-4 h-4" />
            <span>Sondhani Originals · YouTube Link-Only Platform</span>
          </div>
          <h2 className="text-lg font-bold text-white">Donor Video Stories Manager</h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            Videos stream directly from YouTube — only validated YouTube links and story metadata are stored in your database.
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
          { label: 'Featured Original', value: stats.featured, tone: 'text-rose-400' },
          { label: 'Visible in Feed', value: stats.inFeed, tone: 'text-violet-300' },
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
                Paste a YouTube watch, share, or Shorts link. Optional custom thumbnail overrides the YouTube frame.
              </p>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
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

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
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
                  <p
                    className={`text-[11px] ${
                      parsedPreview ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {parsedPreview
                      ? `Valid YouTube link detected · Video ID: ${parsedPreview.videoId}`
                      : 'Please enter a standard youtube.com or youtu.be video link.'}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-200">Video Title *</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={form.videoTitle}
                  onChange={(e) => setForm((p) => ({ ...p, videoTitle: e.target.value }))}
                  placeholder="e.g., How One Emergency Call Changed My Life"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">Donor Name *</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={form.videoDonorName}
                    onChange={(e) => setForm((p) => ({ ...p, videoDonorName: e.target.value }))}
                    placeholder="Dr. Rafiq Hasan"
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
                    placeholder="SZMC-27"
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
                  rows={3}
                  maxLength={1200}
                  value={form.content}
                  onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                  placeholder="Optional story description shown when posted in the Community feed..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              {/* Optional Custom Thumbnail */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                  Custom Thumbnail (Optional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={form.imageUrl || ''}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="Paste image URL or upload below (defaults to YouTube thumbnail)"
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#111218] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleUploadThumbnail}
                  />
                  <button
                    type="button"
                    disabled={uploadingThumb}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors disabled:opacity-50"
                  >
                    {uploadingThumb ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingThumb ? 'Uploading...' : 'Upload'}</span>
                  </button>
                  {form.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                      className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-rose-300 hover:bg-white/5"
                    >
                      Use YouTube Frame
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
                  <span>Featured on Sondhani Originals</span>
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

            {/* Right Live Preview */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Card Preview
              </p>
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#111218]">
                <div className="relative aspect-video w-full">
                  <VideoThumbnail
                    customThumbnailUrl={form.imageUrl || undefined}
                    videoId={parsedPreview?.videoId}
                    title={form.videoTitle || 'Preview Title'}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-11 h-11 rounded-full bg-[#B92F45]/95 text-white flex items-center justify-center shadow-lg">
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    </span>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white space-y-0.5">
                    <p className="text-[10px] text-rose-200">{form.videoCategory}</p>
                    <p className="text-xs font-bold line-clamp-2">
                      {form.videoTitle || 'Your Video Story Title'}
                    </p>
                    <p className="text-[10px] text-white/75 truncate">
                      {form.videoDonorName || 'Donor Name'} · {form.videoDonorBatch || 'SZMC Batch'}
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Status:{' '}
                <span className={form.isPublished ? 'text-emerald-400' : 'text-amber-400'}>
                  {form.isPublished ? 'Published' : 'Draft (hidden from public)'}
                </span>
                {form.isFeaturedStory ? ' · Featured' : ''}
                {form.showInFeed ? ' · In Feed' : ' · Originals Shelf Only'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#B92F45] hover:bg-[#9E2236] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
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
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                filterStatus === status
                  ? 'bg-white/12 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status === 'all' ? `All (${stories.length})` : status === 'published' ? `Published (${stats.published})` : `Drafts (${stats.drafts})`}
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
            Click &ldquo;Add Video Story&rdquo; to attach a YouTube donor interview to Sondhani Originals and optionally share it in the Community feed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStories.map((story) => {
            const isPub = story.isPublished !== false;
            const inFeed = story.showInFeed !== false;
            const isBusy = busyId === story.id;
            const watchUrl = getSafeYouTubeWatchUrl(story.videoId, story.videoUrl);

            return (
              <article
                key={story.id}
                className="rounded-2xl bg-[#181923] border border-white/10 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-video w-full bg-[#111218]">
                  <VideoThumbnail
                    customThumbnailUrl={story.imageUrl}
                    videoId={story.videoId}
                    title={story.videoTitle || 'Donor Story'}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <button
                    type="button"
                    onClick={() => setPreviewStory(story)}
                    className="absolute inset-0 flex items-center justify-center group cursor-pointer"
                    aria-label={`Preview ${story.videoTitle || 'video story'}`}
                  >
                    <span className="w-12 h-12 rounded-full bg-[#B92F45]/95 group-hover:bg-[#A31434] text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </button>
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <p className="text-[10.5px] font-medium text-rose-200">
                      {story.videoCategory || 'Donor Journey'} ·{' '}
                      {isPub ? 'Published' : 'Draft'}
                      {story.isFeaturedStory ? ' · Featured' : ''}
                    </p>
                    <h4 className="text-sm font-bold leading-snug line-clamp-1">
                      {story.videoTitle || 'Untitled Video Story'}
                    </h4>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white">
                      {story.videoDonorName || story.authorName}{' '}
                      <span className="font-normal text-slate-400">
                        · {story.videoDonorBatch || story.authorBatch}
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
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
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
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                        story.isFeaturedStory
                          ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Star
                        className={`w-3 h-3 ${story.isFeaturedStory ? 'fill-current' : ''}`}
                      />
                      <span>{story.isFeaturedStory ? 'Featured' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleQuickPatch(story.id, { showInFeed: !inFeed })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                        inFeed
                          ? 'bg-violet-500/20 text-violet-300 hover:bg-violet-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Rss className="w-3 h-3" />
                      <span>{inFeed ? 'In Feed' : 'Shelf Only'}</span>
                    </button>

                    <div className="ml-auto flex items-center gap-1">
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
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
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
                            className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10.5px] font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-1 rounded-lg bg-white/10 text-slate-300 text-[10.5px]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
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
