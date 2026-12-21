import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  UploadCloud,
  X,
} from 'lucide-react';
import type {
  CollectionItem,
  StudioContentBundle,
} from '../../types/studio';
import { BLOCK_TEMPLATES } from '../../data/defaultStudioState';
import { BlockDataEditor } from './StudioBuilders';
import { PageBlockRenderer } from './StudioPublicRenderers';

export interface InlineLiveEditorProps {
  draft: StudioContentBundle;
  collectionItems: CollectionItem[];
  initialPageSlug?: string;
  hasUnsavedChanges: boolean;
  publishedVersionNumber: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: (note?: string) => Promise<void>;
  onExit: () => void;
  accessToken?: string | null;
}

export const InlineLiveEditor: React.FC<InlineLiveEditorProps> = ({
  draft,
  collectionItems,
  initialPageSlug,
  hasUnsavedChanges,
  publishedVersionNumber,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdateDraft,
  onSaveDraft,
  onPublish,
  onExit,
  accessToken,
}) => {
  const [pageSlug, setPageSlug] = useState<string>(
    initialPageSlug || draft.customPages[0]?.slug || ''
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dragBlockIdx, setDragBlockIdx] = useState<number | null>(null);
  const [dragOverBlockIdx, setDragOverBlockIdx] = useState<number | null>(null);

  const activePage =
    draft.customPages.find((p) => p.slug === pageSlug) || draft.customPages[0] || null;
  const selectedBlock = activePage?.blocks.find((b) => b.id === selectedBlockId) || null;
  const selectedIndex = activePage
    ? activePage.blocks.findIndex((b) => b.id === selectedBlockId)
    : -1;

  const updateActivePageBlocks = (updater: (blocks: any[]) => any[]) => {
    if (!activePage) return;
    onUpdateDraft((prev) => ({
      ...prev,
      customPages: prev.customPages.map((p) =>
        p.id === activePage.id
          ? { ...p, blocks: updater(p.blocks), updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  };

  const addBlock = (type: string) => {
    const tpl = BLOCK_TEMPLATES.find((t) => t.type === type);
    if (!tpl || !activePage) return;
    const blk = tpl.createDefault();
    updateActivePageBlocks((blocks) => [...blocks, blk]);
    setSelectedBlockId(blk.id);
    setShowPicker(false);
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="fixed inset-0 z-[105] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Slim Live Editing Top Bar */}
      <header className="h-14 px-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit Editor</span>
          </button>

          <select
            value={activePage?.slug || ''}
            onChange={(e) => {
              setPageSlug(e.target.value);
              setSelectedBlockId(null);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium"
          >
            {draft.customPages.map((p) => (
              <option key={p.id} value={p.slug}>
                Page: {p.title}
              </option>
            ))}
          </select>

          <span className="hidden md:inline text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap tabular-nums">
            v{publishedVersionNumber} · {hasUnsavedChanges ? 'Draft unsaved' : 'Synced'}
          </span>
        </div>

        {/* Viewport & Undo/Redo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            {([
              { id: 'desktop', icon: Monitor, label: 'Desktop preview' },
              { id: 'tablet', icon: Tablet, label: 'Tablet preview' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile preview' },
            ] as const).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => setViewport(id)}
                className={`p-1.5 rounded-md transition-colors ${
                  viewport === id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-35"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] disabled:opacity-35"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Save & Publish */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Section</span>
          </button>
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
              await onPublish(`Inline edit on ${activePage?.title || 'site'}`);
              setPublishing(false);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <UploadCloud className="w-3.5 h-3.5" />
            )}
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* Main Split: Live Canvas + Focused Side Inspector */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-black/[0.03] dark:bg-black/25">
          <div className={`mx-auto transition-all duration-200 ${frameWidth} rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] min-h-[75vh] shadow-sm`}>
            {activePage ? (
              <PageBlockRenderer
                page={activePage}
                forms={draft.customForms}
                collections={draft.customCollections}
                collectionItems={collectionItems}
                accessToken={accessToken}
                isSignedIn={true}
                isEditMode={true}
                selectedBlockId={selectedBlockId}
                onSelectBlock={(id) => setSelectedBlockId(id)}
                onNavigate={(tab) => {
                  if (tab.startsWith('page:')) {
                    setPageSlug(tab.slice(5));
                    setSelectedBlockId(null);
                  }
                }}
              />
            ) : (
              <div className="p-16 text-center text-sm text-[var(--text-muted)]">
                No custom pages available. Create one in Pages &amp; Blocks.
              </div>
            )}
          </div>
        </div>

        {/* Side Inspector Drawer */}
        <aside className="w-80 xl:w-96 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-y-auto shrink-0 hidden md:flex flex-col">
          {!selectedBlock || !activePage ? (
            <div className="p-4 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Page Sections ({activePage?.blocks.length || 0})
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                  Drag sections to reorder, toggle ON/OFF, or click any section on the canvas to edit.
                </p>
              </div>

              {activePage && activePage.blocks.length > 0 && (
                <div className="space-y-1.5">
                  {activePage.blocks.map((blk, idx) => {
                    const isDragging = dragBlockIdx === idx;
                    const isDragOver =
                      dragOverBlockIdx === idx && dragBlockIdx !== null && dragBlockIdx !== idx;
                    return (
                      <div
                        key={blk.id}
                        draggable
                        onDragStart={(e) => {
                          setDragBlockIdx(idx);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', String(idx));
                        }}
                        onDragOver={(e) => {
                          if (dragBlockIdx === null) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverBlockIdx !== idx) setDragOverBlockIdx(idx);
                        }}
                        onDragLeave={() => {
                          if (dragOverBlockIdx === idx) setDragOverBlockIdx(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const from =
                            dragBlockIdx !== null
                              ? dragBlockIdx
                              : Number(e.dataTransfer.getData('text/plain'));
                          if (Number.isFinite(from) && from !== idx) {
                            updateActivePageBlocks((blocks) => {
                              const copy = [...blocks];
                              const [moved] = copy.splice(from, 1);
                              copy.splice(idx, 0, moved);
                              return copy;
                            });
                          }
                          setDragBlockIdx(null);
                          setDragOverBlockIdx(null);
                        }}
                        onDragEnd={() => {
                          setDragBlockIdx(null);
                          setDragOverBlockIdx(null);
                        }}
                        className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing transition-all ${
                          blk.hidden
                            ? 'bg-[var(--bg-canvas)] opacity-60 border-[var(--border-subtle)]'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                        } ${isDragging ? 'opacity-40' : ''} ${
                          isDragOver
                            ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25'
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedBlockId(blk.id)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left"
                        >
                          <GripVertical className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                              {blk.label}
                            </p>
                            <p className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                              {blk.type}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateActivePageBlocks((blocks) =>
                              blocks.map((b) =>
                                b.id === blk.id ? { ...b, hidden: !b.hidden } : b
                              )
                            )
                          }
                          aria-label={blk.hidden ? 'Show section' : 'Hide section'}
                          className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-muted)] shrink-0"
                        >
                          {blk.hidden ? (
                            <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              <button
                type="button"
                onClick={() => setSelectedBlockId(null)}
                className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                ← All Sections
              </button>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{selectedBlock.label}</p>
                  <p className="text-[11px] font-mono text-[var(--text-muted)]">{selectedBlock.type}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedIndex <= 0}
                    onClick={() =>
                      updateActivePageBlocks((blocks) => {
                        const copy = [...blocks];
                        [copy[selectedIndex - 1], copy[selectedIndex]] = [
                          copy[selectedIndex],
                          copy[selectedIndex - 1],
                        ];
                        return copy;
                      })
                    }
                    className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedIndex >= activePage.blocks.length - 1}
                    onClick={() =>
                      updateActivePageBlocks((blocks) => {
                        const copy = [...blocks];
                        [copy[selectedIndex + 1], copy[selectedIndex]] = [
                          copy[selectedIndex],
                          copy[selectedIndex + 1],
                        ];
                        return copy;
                      })
                    }
                    className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateActivePageBlocks((blocks) => {
                        const copy = { ...structuredClone(selectedBlock), id: `blk-${Date.now()}` };
                        const next = [...blocks];
                        next.splice(selectedIndex + 1, 0, copy);
                        return next;
                      })
                    }
                    className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
                    aria-label="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateActivePageBlocks((blocks) =>
                        blocks.map((b) =>
                          b.id === selectedBlock.id ? { ...b, hidden: !b.hidden } : b
                        )
                      )
                    }
                    className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
                    aria-label="Toggle hidden"
                  >
                    {selectedBlock.hidden ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateActivePageBlocks((blocks) =>
                        blocks.filter((b) => b.id !== selectedBlock.id)
                      );
                      setSelectedBlockId(null);
                    }}
                    className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <BlockDataEditor
                block={selectedBlock}
                forms={draft.customForms}
                collections={draft.customCollections}
                onChange={(nextBlock) =>
                  updateActivePageBlocks((blocks) =>
                    blocks.map((b) => (b.id === selectedBlock.id ? nextBlock : b))
                  )
                }
              />
            </div>
          )}
        </aside>
      </div>

      {/* Block Template Picker Modal */}
      {showPicker && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold">Add Section Block</h3>
              <button
                type="button"
                onClick={() => setShowPicker(false)}
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[70vh] overflow-y-auto">
              {BLOCK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => addBlock(tpl.type)}
                  className="text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 hover:border-[var(--accent-primary)] transition-colors"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{tpl.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-snug">
                    {tpl.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
