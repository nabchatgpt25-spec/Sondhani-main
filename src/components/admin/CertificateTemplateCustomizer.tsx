import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Palette,
  Printer,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import type {
  Certificate,
  CertificateBorderStyle,
  CertificateFontStyle,
  CertificateOverlayScrim,
  CertificateTemplateConfig,
  CertificateThemePreset,
  Donor,
} from '../../types';
import {
  DEFAULT_CERTIFICATE_TEMPLATE,
  mergeCertificateTemplate,
} from '../../data/defaultSiteContent';
import { uploadMediaFile } from '../../utils/uploadImage';
import {
  CERTIFICATE_THEME_STYLES,
  CertificateCanvas,
} from '../certificates/CertificateView';

interface CertificateTemplateCustomizerProps {
  template?: Partial<CertificateTemplateConfig> | null;
  certificates: Certificate[];
  donors: Donor[];
  accessToken?: string | null;
  onSaveTemplate: (
    next: CertificateTemplateConfig
  ) => Promise<{ ok: boolean; error?: string }>;
  onResetTemplate: () => Promise<{ ok: boolean; error?: string }>;
  onNotify?: (msg: string) => void;
}

type EditorTab = 'upload' | 'style' | 'text' | 'fields';

const ACCENT_SWATCHES = [
  '#761D32',
  '#981026',
  '#1F563D',
  '#1E3A8A',
  '#92400E',
  '#334155',
  '#D97706',
  '#6D28D9',
];

interface AssetUploaderCardProps {
  label: string;
  helper: string;
  value: string;
  uploading: boolean;
  onUploadFile: (file: File) => void;
  onRemove: () => void;
  compactPreview?: boolean;
}

const AssetUploaderCard: React.FC<AssetUploaderCardProps> = ({
  label,
  helper,
  value,
  uploading,
  onUploadFile,
  onRemove,
  compactPreview = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file?: File | null) => {
    if (!file || uploading) return;
    onUploadFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className={`rounded-xl border border-dashed p-3.5 transition-colors ${
        dragging
          ? 'border-violet-400 bg-violet-500/10'
          : 'border-white/15 bg-[#12131B]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">{label}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{helper}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-violet-600/30 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{value ? 'Replace' : 'Upload'}</span>
          </button>

          {value && (
            <button
              type="button"
              onClick={onRemove}
              title={`Remove ${label}`}
              aria-label={`Remove ${label}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/10 text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {value ? (
        <div
          className={`mt-2.5 flex items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white/95 p-2 ${
            compactPreview ? 'h-16' : 'h-28'
          }`}
        >
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] py-2.5 text-[11px] font-medium text-slate-400 transition-colors hover:border-violet-400/40 hover:text-slate-200"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Click to browse or drop PNG / JPG / WebP</span>
        </button>
      )}
    </div>
  );
};

export const CertificateTemplateCustomizer: React.FC<
  CertificateTemplateCustomizerProps
> = ({
  template,
  certificates,
  donors,
  accessToken,
  onSaveTemplate,
  onResetTemplate,
  onNotify,
}) => {
  const savedConfig = useMemo(
    () => mergeCertificateTemplate(template),
    [template]
  );

  const [draft, setDraft] = useState<CertificateTemplateConfig>(savedConfig);
  const [editorTab, setEditorTab] = useState<EditorTab>('upload');
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    null
  );
  const [previewKey, setPreviewKey] = useState<string>('default');

  useEffect(() => {
    setDraft(savedConfig);
  }, [savedConfig]);

  const isDirty = useMemo(() => {
    const normalize = (cfg: CertificateTemplateConfig) => {
      const { updatedAt: _omit, ...rest } = cfg;
      return JSON.stringify(rest);
    };
    return normalize(draft) !== normalize(savedConfig);
  }, [draft, savedConfig]);

  const previewCertificate: Certificate = useMemo(() => {
    if (previewKey.startsWith('cert:')) {
      const certId = previewKey.slice(5);
      const found = certificates.find((c) => c.id === certId);
      if (found) return found;
    }
    if (previewKey.startsWith('donor:')) {
      const donorId = previewKey.slice(6);
      const donor = donors.find((d) => d.id === donorId);
      if (donor) {
        return {
          id: 'SDN-CERT-2026-PREVIEW',
          donorId: donor.id,
          donorName: donor.fullName,
          achievementName: 'Gold Donor',
          verifiedDonationCount: Math.max(donor.donationCount, 1),
          issueDate: new Date().toISOString().slice(0, 10),
          authorizedSigner: draft.primarySignerName || 'Dr. M. Rahman / GS',
        };
      }
    }
    if (certificates.length > 0) return certificates[0];
    return {
      id: 'SDN-CERT-2026-000142',
      donorId: 'sample',
      donorName: 'Nurul Anam Bashir',
      achievementName: 'Gold Donor',
      verifiedDonationCount: 7,
      issueDate: '2026-06-14',
      authorizedSigner: draft.primarySignerName || 'Dr. M. Rahman / GS',
    };
  }, [previewKey, certificates, donors, draft.primarySignerName]);

  const patchDraft = <K extends keyof CertificateTemplateConfig>(
    key: K,
    value: CertificateTemplateConfig[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (feedback) setFeedback(null);
  };

  const handleUploadAsset = async (
    slot:
      | 'customBackgroundUrl'
      | 'customLogoUrl'
      | 'signatureImageUrl'
      | 'secondarySignatureImageUrl'
      | 'sealImageUrl',
    file: File
  ) => {
    setUploadingSlot(slot);
    setFeedback(null);
    try {
      const uploaded = await uploadMediaFile(file, 'certificate', accessToken);
      setDraft((prev) => ({
        ...prev,
        [slot]: uploaded.url,
        ...(slot === 'customBackgroundUrl' ? { mode: 'uploaded' } : {}),
        ...(slot === 'sealImageUrl' ? { showSeal: true } : {}),
      }));
      const msg =
        slot === 'customBackgroundUrl'
          ? 'Custom certificate design uploaded. Adjust positions if needed, then click Save & Publish.'
          : 'Image uploaded. Click Save & Publish to apply it to all certificates.';
      setFeedback({ ok: true, msg });
      onNotify?.(msg);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to upload image file.';
      setFeedback({ ok: false, msg });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await onSaveTemplate(draft);
      if (res.ok) {
        setFeedback({
          ok: true,
          msg: 'Certificate template published live across Sondhani.',
        });
      } else {
        setFeedback({
          ok: false,
          msg: res.error || 'Could not save certificate template.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setFeedback(null);
    try {
      const res = await onResetTemplate();
      if (res.ok) {
        setDraft({ ...DEFAULT_CERTIFICATE_TEMPLATE });
        setFeedback({
          ok: true,
          msg: 'Certificate design reset to built-in Sondhani default.',
        });
      } else {
        setFeedback({
          ok: false,
          msg: res.error || 'Could not reset certificate template.',
        });
      }
    } finally {
      setResetting(false);
    }
  };

  const handleThemeSelect = (preset: CertificateThemePreset) => {
    const theme = CERTIFICATE_THEME_STYLES[preset];
    setDraft((prev) => ({
      ...prev,
      mode: 'styled',
      themePreset: preset,
      accentColor: theme.defaultAccent,
      textColor: theme.text,
    }));
    setFeedback(null);
  };

  const editorTabs: Array<{ id: EditorTab; label: string; icon: React.ReactNode }> = [
    { id: 'upload', label: 'Upload', icon: <Upload className="h-3.5 w-3.5" /> },
    { id: 'style', label: 'Style', icon: <Palette className="h-3.5 w-3.5" /> },
    { id: 'text', label: 'Text', icon: <Type className="h-3.5 w-3.5" /> },
    { id: 'fields', label: 'Fields', icon: <SlidersHorizontal className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#181923] p-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
            <LayoutTemplate className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-white sm:text-lg">
              Certificate Template Customizer
            </h2>
            <p className="text-xs text-slate-400">
              Upload your own certificate background, logo, signatures, or stamp from your computer and preview live.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirty && (
            <span className="text-xs font-medium text-amber-300 mr-1">
              Unsaved changes
            </span>
          )}
          <button
            type="button"
            disabled={resetting || saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.1] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {resetting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            disabled={saving || Boolean(uploadingSlot)}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save &amp; Publish Live</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.ok && <Check className="h-4 w-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Controls */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-4 sm:p-5 lg:col-span-5 space-y-4">
          {/* Segmented Tabs */}
          <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/[0.07] bg-[#111218] p-1">
            {editorTabs.map((tab) => {
              const active = editorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: UPLOAD FROM COMPUTER */}
          {editorTab === 'upload' && (
            <div className="space-y-3.5">
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-300">
                  Design Mode
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.07] bg-[#111218] p-1">
                  <button
                    type="button"
                    onClick={() => patchDraft('mode', 'styled')}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      draft.mode === 'styled'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Built-in Template
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDraft('mode', 'uploaded')}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      draft.mode === 'uploaded'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    My Uploaded Design
                  </button>
                </div>
              </div>

              <AssetUploaderCard
                label="Certificate Design / Background"
                helper="Upload a blank A4 landscape certificate (PNG/JPG/WebP) created in Canva, Photoshop, or Illustrator."
                value={draft.customBackgroundUrl}
                uploading={uploadingSlot === 'customBackgroundUrl'}
                onUploadFile={(f) => handleUploadAsset('customBackgroundUrl', f)}
                onRemove={() =>
                  setDraft((prev) => ({
                    ...prev,
                    customBackgroundUrl: '',
                    mode: 'styled',
                  }))
                }
              />

              {draft.customBackgroundUrl && (
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#12131B] p-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">
                      Image Fit
                    </label>
                    <select
                      value={draft.backgroundFit}
                      onChange={(e) =>
                        patchDraft(
                          'backgroundFit',
                          e.target.value === 'contain' ? 'contain' : 'cover'
                        )
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#181923] px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    >
                      <option value="cover">Fill Canvas (Cover)</option>
                      <option value="contain">Show Full Image (Contain)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-400">
                      Readability Tint
                    </label>
                    <select
                      value={draft.overlayScrim}
                      onChange={(e) =>
                        patchDraft(
                          'overlayScrim',
                          e.target.value as CertificateOverlayScrim
                        )
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#181923] px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    >
                      <option value="none">None</option>
                      <option value="light">Soft Light Overlay</option>
                      <option value="dark">Soft Dark Overlay</option>
                    </select>
                  </div>

                  <div className="col-span-2 space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Background Opacity</span>
                      <span className="font-mono tabular-nums text-white">
                        {draft.backgroundOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={draft.backgroundOpacity}
                      onChange={(e) =>
                        patchDraft('backgroundOpacity', Number(e.target.value))
                      }
                      className="w-full accent-violet-500"
                    />
                  </div>

                  {draft.overlayScrim !== 'none' && (
                    <div className="col-span-2 space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Tint Strength</span>
                        <span className="font-mono tabular-nums text-white">
                          {draft.overlayScrimOpacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={75}
                        value={draft.overlayScrimOpacity}
                        onChange={(e) =>
                          patchDraft('overlayScrimOpacity', Number(e.target.value))
                        }
                        className="w-full accent-violet-500"
                      />
                    </div>
                  )}
                </div>
              )}

              <AssetUploaderCard
                label="Organization Logo (Optional)"
                helper="Replaces the default Sondhani logo at the top and watermark."
                value={draft.customLogoUrl}
                uploading={uploadingSlot === 'customLogoUrl'}
                compactPreview
                onUploadFile={(f) => handleUploadAsset('customLogoUrl', f)}
                onRemove={() => patchDraft('customLogoUrl', '')}
              />

              <AssetUploaderCard
                label="Authorized Signature Image"
                helper="Transparent PNG signature for the main signatory."
                value={draft.signatureImageUrl}
                uploading={uploadingSlot === 'signatureImageUrl'}
                compactPreview
                onUploadFile={(f) => handleUploadAsset('signatureImageUrl', f)}
                onRemove={() => patchDraft('signatureImageUrl', '')}
              />

              <AssetUploaderCard
                label="Second Signature Image (Optional)"
                helper="Add a second signature (e.g. President + General Secretary)."
                value={draft.secondarySignatureImageUrl}
                uploading={uploadingSlot === 'secondarySignatureImageUrl'}
                compactPreview
                onUploadFile={(f) =>
                  handleUploadAsset('secondarySignatureImageUrl', f)
                }
                onRemove={() => patchDraft('secondarySignatureImageUrl', '')}
              />

              <AssetUploaderCard
                label="Official Stamp / Seal (Optional)"
                helper="Transparent PNG seal displayed beside the QR verification block."
                value={draft.sealImageUrl}
                uploading={uploadingSlot === 'sealImageUrl'}
                compactPreview
                onUploadFile={(f) => handleUploadAsset('sealImageUrl', f)}
                onRemove={() =>
                  setDraft((prev) => ({
                    ...prev,
                    sealImageUrl: '',
                    showSeal: false,
                  }))
                }
              />
            </div>
          )}

          {/* TAB 2: STYLE */}
          {editorTab === 'style' && (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-300">
                  Color Theme Preset
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(
                    Object.keys(CERTIFICATE_THEME_STYLES) as CertificateThemePreset[]
                  ).map((presetKey) => {
                    const t = CERTIFICATE_THEME_STYLES[presetKey];
                    const active =
                      draft.mode === 'styled' && draft.themePreset === presetKey;
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() => handleThemeSelect(presetKey)}
                        className={`rounded-xl border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-violet-400 bg-violet-500/15'
                            : 'border-white/10 bg-[#12131B] hover:border-white/25'
                        }`}
                      >
                        <div
                          className="mb-1.5 h-8 w-full rounded-md border border-black/15"
                          style={{
                            background: t.bg,
                            boxShadow: `inset 0 0 0 2px ${t.defaultAccent}`,
                          }}
                        />
                        <p className="text-[11px] font-semibold text-white">
                          {t.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Border Style
                  </label>
                  <select
                    value={draft.borderStyle}
                    onChange={(e) =>
                      patchDraft(
                        'borderStyle',
                        e.target.value as CertificateBorderStyle
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    <option value="double">Classic Double</option>
                    <option value="ornate">Ornate Framed</option>
                    <option value="solid">Minimal Solid</option>
                    <option value="none">No Border</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Typography
                  </label>
                  <select
                    value={draft.fontStyle}
                    onChange={(e) =>
                      patchDraft(
                        'fontStyle',
                        e.target.value as CertificateFontStyle
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    <option value="serif">Formal Serif</option>
                    <option value="modern">Modern Sans</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">
                    Accent Color
                  </label>
                  <span className="font-mono text-[11px] text-slate-400">
                    {draft.accentColor}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Set accent color ${hex}`}
                      onClick={() => patchDraft('accentColor', hex)}
                      className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                        draft.accentColor.toUpperCase() === hex.toUpperCase()
                          ? 'border-white ring-2 ring-violet-400'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom accent color"
                    value={draft.accentColor}
                    onChange={(e) =>
                      patchDraft('accentColor', e.target.value.toUpperCase())
                    }
                    className="h-7 w-10 cursor-pointer rounded border border-white/20 bg-transparent"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#12131B] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-white">Text Color</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {draft.textColor}
                  </p>
                </div>
                <input
                  type="color"
                  aria-label="Custom text color"
                  value={draft.textColor}
                  onChange={(e) =>
                    patchDraft('textColor', e.target.value.toUpperCase())
                  }
                  className="h-8 w-12 cursor-pointer rounded border border-white/20 bg-transparent"
                />
              </div>

              {draft.mode === 'styled' && draft.showWatermark && (
                <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#12131B] px-3.5 py-3">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span className="font-semibold">Watermark Opacity</span>
                    <span className="font-mono tabular-nums text-white">
                      {draft.watermarkOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={draft.watermarkOpacity}
                    onChange={(e) =>
                      patchDraft('watermarkOpacity', Number(e.target.value))
                    }
                    className="w-full accent-violet-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TEXT */}
          {editorTab === 'text' && (
            <div className="space-y-3">
              {[
                {
                  key: 'orgTitle' as const,
                  label: 'Organization Name',
                  placeholder: 'SONDHANI',
                },
                {
                  key: 'orgSubtitle' as const,
                  label: 'Unit / Subtitle',
                  placeholder:
                    'Shaheed Ziaur Rahman Medical College (SZMC) Unit, Bogura',
                },
                {
                  key: 'certificateTitle' as const,
                  label: 'Certificate Heading',
                  placeholder: 'CERTIFICATE OF HONOUR',
                },
                {
                  key: 'presentedText' as const,
                  label: 'Presented Line',
                  placeholder: 'This prestigious recognition is presented to',
                },
                {
                  key: 'bodyPrefix' as const,
                  label: 'Body Text (Before Donation Count)',
                  placeholder: 'In profound appreciation of...',
                },
                {
                  key: 'bodySuffix' as const,
                  label: 'Body Text (After Donation Count)',
                  placeholder: 'awarding the prestigious distinction of',
                },
                {
                  key: 'primarySignerName' as const,
                  label: 'Primary Signer Name (Optional Override)',
                  placeholder: 'Leave blank to use issued certificate signer',
                },
                {
                  key: 'primarySignerTitle' as const,
                  label: 'Primary Signer Title',
                  placeholder: 'President & General Secretary, Sondhani SZMC',
                },
                {
                  key: 'secondarySignerName' as const,
                  label: 'Second Signer Name (Optional)',
                  placeholder: 'e.g. Dr. Tariqul Islam',
                },
                {
                  key: 'secondarySignerTitle' as const,
                  label: 'Second Signer Title (Optional)',
                  placeholder: 'e.g. President, Sondhani SZMC',
                },
                {
                  key: 'footerNote' as const,
                  label: 'Modal Archive Note',
                  placeholder: 'Permanent verification archive note...',
                },
              ].map((field) => (
                <div key={field.key}>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={draft[field.key]}
                    onChange={(e) => patchDraft(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: FIELDS & ALIGNMENT */}
          {editorTab === 'fields' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-300">
                  Show / Hide Elements
                </p>
                <p className="text-[11px] text-slate-400">
                  If your uploaded certificate image already includes the logo or title, toggle those off so only dynamic fields appear on top.
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {[
                    { key: 'showLogo' as const, label: 'Organization Logo' },
                    { key: 'showOrgHeader' as const, label: 'Org Title & Subtitle' },
                    { key: 'showCertificateTitle' as const, label: 'Certificate Heading' },
                    { key: 'showBodyText' as const, label: 'Donation Body Text' },
                    { key: 'showAchievementBadge' as const, label: 'Achievement Badge' },
                    { key: 'showIssueMeta' as const, label: 'Issue Date & ID' },
                    { key: 'showQr' as const, label: 'Verification QR Code' },
                    { key: 'showSignatures' as const, label: 'Signature Block' },
                    { key: 'showCornerOrnaments' as const, label: 'Corner Ornaments' },
                    { key: 'showWatermark' as const, label: 'Center Watermark' },
                    { key: 'showSeal' as const, label: 'Official Stamp / Seal' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#12131B] px-3 py-2 text-xs text-slate-200 transition-colors hover:border-white/20"
                    >
                      <span className="truncate">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(draft[item.key])}
                        onChange={(e) => patchDraft(item.key, e.target.checked)}
                        className="h-4 w-4 shrink-0 rounded accent-violet-500"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {draft.mode === 'uploaded' && (
                <div className="space-y-3 rounded-xl border border-violet-400/25 bg-violet-500/10 p-3.5">
                  <p className="text-xs font-semibold text-violet-100">
                    Align Overlay Fields on Uploaded Design
                  </p>
                  {[
                    {
                      key: 'nameYPercent' as const,
                      label: 'Donor Name Vertical Position',
                      min: 18,
                      max: 75,
                    },
                    {
                      key: 'detailsYPercent' as const,
                      label: 'Donation Count & Badge Position',
                      min: 30,
                      max: 84,
                    },
                    {
                      key: 'footerYPercent' as const,
                      label: 'Date, QR & Signature Row',
                      min: 62,
                      max: 92,
                    },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-violet-100/90">
                        <span>{slider.label}</span>
                        <span className="font-mono tabular-nums">
                          {draft[slider.key]}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        value={draft[slider.key]}
                        onChange={(e) =>
                          patchDraft(slider.key, Number(e.target.value))
                        }
                        className="w-full accent-violet-400"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Live Preview */}
        <div className="space-y-3 lg:sticky lg:top-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Live Certificate Preview</h3>
                <p className="text-[11px] text-slate-400">
                  {draft.mode === 'uploaded' && draft.customBackgroundUrl
                    ? 'Showing your uploaded certificate image with dynamic fields overlaid.'
                    : 'Showing built-in printable template with live edits.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Choose preview recipient"
                  value={previewKey}
                  onChange={(e) => setPreviewKey(e.target.value)}
                  className="max-w-[210px] rounded-lg border border-white/10 bg-[#111218] px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                >
                  <option value="default">Default Sample</option>
                  {certificates.length > 0 && (
                    <optgroup label="Issued Certificates">
                      {certificates.slice(0, 12).map((c) => (
                        <option key={c.id} value={`cert:${c.id}`}>
                          {c.donorName} ({c.id})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {donors.length > 0 && (
                    <optgroup label="Registered Donors">
                      {donors.slice(0, 12).map((d) => (
                        <option key={d.id} value={`donor:${d.id}`}>
                          {d.fullName} ({d.bloodGroup})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.1] whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Test</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#0F1017] p-3 sm:p-4">
              <CertificateCanvas
                id="printable-certificate"
                certificate={previewCertificate}
                template={draft}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              Tip: Save &amp; Publish updates every auto-generated certificate immediately across donor profiles, verification links, and print/PDF exports.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
