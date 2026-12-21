import React, { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Monitor,
  Save,
  Smartphone,
  Tablet,
  UploadCloud,
  X,
} from 'lucide-react';
import type { CollectionItem, StudioContentBundle } from '../../types/studio';

export interface DraftPreviewModalProps {
  isOpen: boolean;
  draft: StudioContentBundle;
  collectionItems: CollectionItem[];
  initialTarget?: string;
  hasUnpublishedChanges: boolean;
  publishedVersionNumber: number;
  onSaveDraft: () => Promise<void>;
  onPublish: (note?: string) => Promise<void>;
  onClose: () => void;
}

export const DraftPreviewModal: React.FC<DraftPreviewModalProps> = ({
  isOpen,
  draft,
  collectionItems,
  initialTarget = 'home',
  hasUnpublishedChanges,
  publishedVersionNumber,
  onSaveDraft,
  onPublish,
  onClose,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [target, setTarget] = useState<string>(initialTarget);
  const [iframeReady, setIframeReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTarget(initialTarget || 'home');
      setIframeReady(false);
    }
  }, [isOpen, initialTarget]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const sendDraftToFrame = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: 'sondhani:studio-preview',
        draft,
        collectionItems,
        target,
      },
      window.location.origin
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'sondhani:studio-preview-ready') {
        setIframeReady(true);
        sendDraftToFrame();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });

  useEffect(() => {
    if (isOpen && iframeReady) {
      sendDraftToFrame();
    }
  }, [isOpen, iframeReady, draft, collectionItems, target]);

  if (!isOpen) return null;

  const previewUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?studio_preview=1&tab=${encodeURIComponent(target)}`
      : '/?studio_preview=1';

  const frameClass =
    viewport === 'mobile'
      ? 'w-[390px] max-w-full rounded-[28px] border-[6px] border-neutral-800 shadow-2xl'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full rounded-2xl border-4 border-neutral-800 shadow-xl'
        : 'w-full rounded-xl border border-[var(--border-subtle)] shadow-sm';

  return (
    <div
      className="fixed inset-0 z-[130] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      role="dialog"
      aria-modal="true"
      aria-label="Preview before publish"
    >
      {/* Top Preview Bar */}
      <header className="h-14 px-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Back to Studio</span>
          </button>

          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium"
            aria-label="Choose page to preview"
          >
            <option value="home">Live Homepage (Draft Layout)</option>
            {draft.customPages.map((p) => (
              <option key={p.id} value={`page:${p.slug}`}>
                Page: {p.title}
              </option>
            ))}
          </select>

          <span className="hidden lg:inline text-[11px] font-medium text-amber-600 dark:text-amber-400 whitespace-nowrap">
            Preview Before Publish · Live is v{publishedVersionNumber}
            {hasUnpublishedChanges ? ' (unsaved draft changes shown)' : ''}
          </span>
        </div>

        {/* Viewport Switcher */}
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
          {([
            { id: 'desktop', icon: Monitor, label: 'Desktop' },
            { id: 'tablet', icon: Tablet, label: 'Tablet' },
            { id: 'mobile', icon: Smartphone, label: 'Mobile' },
          ] as const).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                viewport === id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              aria-label={`${label} preview`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Draft Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await onSaveDraft();
              setSaving(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium whitespace-nowrap"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={async () => {
              setPublishing(true);
              await onPublish('Published after preview');
              setPublishing(false);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <UploadCloud className="w-3.5 h-3.5" />
            )}
            <span>Publish Changes</span>
          </button>
        </div>
      </header>

      {/* Isolated Responsive Preview Frame */}
      <div className="flex-1 overflow-auto bg-neutral-200/70 dark:bg-neutral-950 p-3 sm:p-5 flex justify-center">
        <div className={`relative h-full min-h-[600px] bg-white dark:bg-neutral-900 overflow-hidden transition-all duration-200 ${frameClass}`}>
          {!iframeReady && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)]">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--accent-primary)]" />
              <span>Loading draft preview...</span>
            </div>
          )}
          <iframe
            ref={iframeRef}
            title="Draft Preview"
            src={previewUrl}
            onLoad={() => {
              setIframeReady(true);
              sendDraftToFrame();
            }}
            className="w-full h-full border-0 bg-[var(--bg-canvas)]"
          />
        </div>
      </div>
    </div>
  );
};
