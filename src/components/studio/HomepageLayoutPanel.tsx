import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import type { HomepageSectionKey, StudioContentBundle } from '../../types/studio';
import {
  DEFAULT_HOMEPAGE_SECTION_ORDER,
  HOMEPAGE_SECTIONS,
} from '../../data/defaultStudioState';

export function resolveNormalizedHomepageOrder(rawOrder?: string[]): HomepageSectionKey[] {
  const validKeys = new Set<string>(HOMEPAGE_SECTIONS.map((s) => s.key));
  const seen = new Set<HomepageSectionKey>();
  const ordered: HomepageSectionKey[] = [];

  for (const key of rawOrder || []) {
    if (validKeys.has(key) && !seen.has(key as HomepageSectionKey)) {
      seen.add(key as HomepageSectionKey);
      ordered.push(key as HomepageSectionKey);
    }
  }
  for (const meta of HOMEPAGE_SECTIONS) {
    if (!seen.has(meta.key)) {
      ordered.push(meta.key);
    }
  }
  return ordered;
}

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export interface HomepageLayoutPanelProps {
  draft: StudioContentBundle;
  canEdit: boolean;
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onOpenPreview: (target?: string) => void;
}

export const HomepageLayoutPanel: React.FC<HomepageLayoutPanelProps> = ({
  draft,
  canEdit,
  onUpdateDraft,
  onOpenPreview,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const metaByKey = useMemo(
    () => new Map(HOMEPAGE_SECTIONS.map((s) => [s.key, s])),
    []
  );

  const orderedKeys = useMemo(
    () => resolveNormalizedHomepageOrder(draft.homepageSectionOrder),
    [draft.homepageSectionOrder]
  );

  const hiddenSet = useMemo(
    () => new Set(draft.hiddenHomepageSections || []),
    [draft.hiddenHomepageSections]
  );

  const visibleCount = orderedKeys.filter((k) => !hiddenSet.has(k)).length;
  const hiddenCount = orderedKeys.length - visibleCount;

  const setOrder = (nextOrder: HomepageSectionKey[]) => {
    onUpdateDraft((prev) => ({
      ...prev,
      homepageSectionOrder: nextOrder,
    }));
  };

  const toggleVisibility = (key: HomepageSectionKey) => {
    onUpdateDraft((prev) => {
      const nextHidden = new Set(prev.hiddenHomepageSections || []);
      if (nextHidden.has(key)) {
        nextHidden.delete(key);
      } else {
        nextHidden.add(key);
      }
      return {
        ...prev,
        hiddenHomepageSections: Array.from(nextHidden),
      };
    });
  };

  const resetToDefault = () => {
    onUpdateDraft((prev) => ({
      ...prev,
      homepageSectionOrder: [...DEFAULT_HOMEPAGE_SECTION_ORDER],
      hiddenHomepageSections: [],
    }));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left: Drag-and-drop Section Manager */}
      <div className="xl:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Homepage Sections Order &amp; Visibility
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Drag any section row to reorder it on the homepage, or toggle visibility ON/OFF.{' '}
              <span className="font-mono tabular-nums">
                {visibleCount} on · {hiddenCount} off
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canEdit && (
              <button
                type="button"
                onClick={resetToDefault}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Order</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenPreview('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Before Publish</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {orderedKeys.map((key, idx) => {
            const meta = metaByKey.get(key);
            if (!meta) return null;
            const isHidden = hiddenSet.has(key);
            const isDragging = dragIndex === idx;
            const isDragOver = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;

            return (
              <div
                key={key}
                draggable={canEdit}
                onDragStart={(e) => {
                  if (!canEdit) return;
                  setDragIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  if (!canEdit || dragIndex === null) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIndex !== idx) setDragOverIndex(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) setDragOverIndex(null);
                }}
                onDrop={(e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  const from =
                    dragIndex !== null ? dragIndex : Number(e.dataTransfer.getData('text/plain'));
                  if (Number.isFinite(from) && from !== idx) {
                    setOrder(moveItem(orderedKeys, from, idx));
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 transition-all select-none ${
                  isHidden
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-65'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                } ${isDragging ? 'opacity-45 scale-[0.99]' : ''} ${
                  isDragOver
                    ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25'
                    : ''
                } ${canEdit ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 text-[var(--text-muted)] shrink-0">
                    <GripVertical className="w-4 h-4" />
                    <span className="w-5 text-[11px] font-mono tabular-nums text-center">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {meta.label}
                      </p>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wide ${
                          isHidden
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isHidden ? 'Hidden' : 'Visible'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {meta.description}
                    </p>
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setOrder(moveItem(orderedKeys, idx, idx - 1))}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg border border-transparent hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                      aria-label={`Move ${meta.label} up`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrder(moveItem(orderedKeys, idx, idx + 1))}
                      disabled={idx === orderedKeys.length - 1}
                      className="p-1.5 rounded-lg border border-transparent hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                      aria-label={`Move ${meta.label} down`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!isHidden}
                      aria-label={`Toggle ${meta.label} visibility`}
                      onClick={() => toggleVisibility(key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        isHidden
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/15'
                          : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15'
                      }`}
                    >
                      {isHidden ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>OFF</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>ON</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Quick Live Stack Preview (Desktop / Mobile) */}
      <div className="xl:col-span-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">Layout Preview</h4>
            <p className="text-xs text-[var(--text-muted)]">
              Draft stack order across screen sizes.
            </p>
          </div>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                previewMode === 'desktop'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                previewMode === 'mobile'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-black/[0.03] dark:bg-black/25 p-4 flex justify-center">
          <div
            className={`w-full transition-all duration-200 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-sm overflow-hidden ${
              previewMode === 'mobile' ? 'max-w-[260px]' : 'max-w-full'
            }`}
          >
            <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
              <span>{previewMode === 'mobile' ? '390px Mobile' : '1280px Desktop'}</span>
              <span>{visibleCount} visible</span>
            </div>
            <div className="p-3 space-y-2 max-h-[520px] overflow-y-auto">
              {orderedKeys.filter((k) => !hiddenSet.has(k)).length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--text-muted)]">
                  All homepage sections are currently hidden.
                </div>
              ) : (
                orderedKeys
                  .filter((k) => !hiddenSet.has(k))
                  .map((key, idx) => {
                    const meta = metaByKey.get(key);
                    if (!meta) return null;
                    return (
                      <div
                        key={key}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[var(--text-primary)] truncate">
                            {idx + 1}. {meta.label}
                          </p>
                          {previewMode === 'desktop' && (
                            <p className="text-[10px] text-[var(--text-muted)] truncate">
                              {meta.description}
                            </p>
                          )}
                        </div>
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                      </div>
                    );
                  })
              )}

              {hiddenCount > 0 && (
                <div className="pt-2 border-t border-dashed border-[var(--border-subtle)] space-y-1">
                  <p className="text-[10px] font-medium text-[var(--text-muted)]">
                    Hidden in draft ({hiddenCount})
                  </p>
                  {orderedKeys
                    .filter((k) => hiddenSet.has(k))
                    .map((key) => {
                      const meta = metaByKey.get(key);
                      if (!meta) return null;
                      return (
                        <div
                          key={key}
                          className="rounded-md border border-dashed border-amber-500/35 px-2.5 py-1.5 text-[10px] text-amber-700 dark:text-amber-300 line-through truncate"
                        >
                          {meta.label}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
            <div className="px-3 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => onOpenPreview('home')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Open Full Live {previewMode === 'mobile' ? 'Mobile' : 'Desktop'} Preview</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
