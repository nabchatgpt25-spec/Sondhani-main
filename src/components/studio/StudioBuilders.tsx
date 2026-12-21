import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CustomCollection,
  CustomForm,
  CustomPage,
  FeatureFlagConfig,
  FeatureMode,
  MediaAssetItem,
  NavigationConfig,
  NavMenuItem,
  PageBlockItem,
  PageVisibility,
  StudioContentBundle,
} from '../../types/studio';
import { BLOCK_TEMPLATES } from '../../data/defaultStudioState';
import { sanitizeSafeUrl, slugifyTitle } from '../../utils/studioSecurity';
import { uploadMediaFile } from '../../utils/uploadImage';

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const BlockDataEditor: React.FC<{
  block: PageBlockItem;
  forms: CustomForm[];
  collections: CustomCollection[];
  onChange: (next: PageBlockItem) => void;
}> = ({ block, forms, collections, onChange }) => {
  const d = block.data || {};
  const setData = (patch: Record<string, any>) =>
    onChange({ ...block, data: { ...d, ...patch } });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-[var(--text-muted)]">Section Label</label>
          <input
            type="text"
            value={block.label}
            onChange={(e) => onChange({ ...block, label: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-[var(--text-muted)]">Spacing</label>
          <select
            value={block.spacing || 'normal'}
            onChange={(e) => onChange({ ...block, spacing: e.target.value as any })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
          >
            <option value="compact">Compact</option>
            <option value="normal">Normal</option>
            <option value="spacious">Spacious</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-[var(--text-muted)]">Surface</label>
          <select
            value={block.surface || 'plain'}
            onChange={(e) => onChange({ ...block, surface: e.target.value as any })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
          >
            <option value="plain">Plain Canvas</option>
            <option value="subtle">Subtle Card</option>
            <option value="accent">Accent Band</option>
          </select>
        </div>
      </div>

      {block.type === 'hero' && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Eyebrow"
            value={d.eyebrow || ''}
            onChange={(e) => setData({ eyebrow: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
          />
          <input
            placeholder="Headline"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold"
          />
          <textarea
            rows={2}
            placeholder="Subtitle"
            value={d.subtitle || ''}
            onChange={(e) => setData({ subtitle: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Primary Button Label"
              value={d.primaryLabel || ''}
              onChange={(e) => setData({ primaryLabel: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Target (e.g. tab:find_blood)"
              value={d.primaryTarget || ''}
              onChange={(e) => setData({ primaryTarget: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
            />
            <input
              placeholder="Secondary Button Label"
              value={d.secondaryLabel || ''}
              onChange={(e) => setData({ secondaryLabel: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Target (e.g. tab:about)"
              value={d.secondaryTarget || ''}
              onChange={(e) => setData({ secondaryTarget: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>
      )}

      {block.type === 'rich_text' && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          <textarea
            rows={5}
            placeholder="Paragraphs separated by blank lines"
            value={d.body || ''}
            onChange={(e) => setData({ body: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          />
        </div>
      )}

      {block.type === 'stats_strip' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          {(Array.isArray(d.items) ? d.items : []).map((st: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                value={st.value || ''}
                onChange={(e) => {
                  const next = [...d.items];
                  next[idx] = { ...next[idx], value: e.target.value };
                  setData({ items: next });
                }}
                placeholder="Value"
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
              />
              <input
                value={st.label || ''}
                onChange={(e) => {
                  const next = [...d.items];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setData({ items: next });
                }}
                placeholder="Label"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setData({ items: d.items.filter((_: any, i: number) => i !== idx) })}
                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setData({ items: [...(d.items || []), { value: '0', label: 'New metric' }] })}
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            + Add metric
          </button>
        </div>
      )}

      {block.type === 'card_grid' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Grid Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          {(Array.isArray(d.cards) ? d.cards : []).map((card: any, idx: number) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                value={card.title || ''}
                onChange={(e) => {
                  const next = [...d.cards];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setData({ cards: next });
                }}
                placeholder="Card title"
                className="sm:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
              <input
                value={card.description || ''}
                onChange={(e) => {
                  const next = [...d.cards];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setData({ cards: next });
                }}
                placeholder="Card description"
                className="sm:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setData({ cards: d.cards.filter((_: any, i: number) => i !== idx) })}
                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg justify-self-end"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setData({ cards: [...(d.cards || []), { title: 'New Card', description: 'Add details.' }] })
            }
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            + Add card
          </button>
        </div>
      )}

      {block.type === 'media_split' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={d.body || ''}
            onChange={(e) => setData({ body: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              placeholder="Image URL"
              value={d.imageUrl || ''}
              onChange={(e) => setData({ imageUrl: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            />
            <select
              value={d.imagePosition || 'right'}
              onChange={(e) => setData({ imagePosition: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            >
              <option value="right">Image Right</option>
              <option value="left">Image Left</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Button Label"
              value={d.ctaLabel || ''}
              onChange={(e) => setData({ ctaLabel: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Target (e.g. tab:our_works)"
              value={d.ctaTarget || ''}
              onChange={(e) => setData({ ctaTarget: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>
      )}

      {block.type === 'faq_accordion' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          {(Array.isArray(d.items) ? d.items : []).map((faq: any, idx: number) => (
            <div key={idx} className="space-y-1.5 pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <input
                  value={faq.q || ''}
                  onChange={(e) => {
                    const next = [...d.items];
                    next[idx] = { ...next[idx], q: e.target.value };
                    setData({ items: next });
                  }}
                  placeholder="Question"
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setData({ items: d.items.filter((_: any, i: number) => i !== idx) })}
                  className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a || ''}
                onChange={(e) => {
                  const next = [...d.items];
                  next[idx] = { ...next[idx], a: e.target.value };
                  setData({ items: next });
                }}
                placeholder="Answer"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setData({ items: [...(d.items || []), { q: 'New question?', a: 'Answer here.' }] })}
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            + Add FAQ item
          </button>
        </div>
      )}

      {block.type === 'timeline' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          {(Array.isArray(d.steps) ? d.steps : []).map((st: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                value={st.num || ''}
                onChange={(e) => {
                  const next = [...d.steps];
                  next[idx] = { ...next[idx], num: e.target.value };
                  setData({ steps: next });
                }}
                className="w-12 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs font-mono"
              />
              <input
                value={st.title || ''}
                onChange={(e) => {
                  const next = [...d.steps];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setData({ steps: next });
                }}
                placeholder="Title"
                className="w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
              />
              <input
                value={st.desc || ''}
                onChange={(e) => {
                  const next = [...d.steps];
                  next[idx] = { ...next[idx], desc: e.target.value };
                  setData({ steps: next });
                }}
                placeholder="Description"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setData({ steps: d.steps.filter((_: any, i: number) => i !== idx) })}
                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setData({
                steps: [
                  ...(d.steps || []),
                  { num: String((d.steps?.length || 0) + 1).padStart(2, '0'), title: 'Step', desc: 'Details.' },
                ],
              })
            }
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            + Add step
          </button>
        </div>
      )}

      {block.type === 'cta_banner' && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <input
            placeholder="Heading"
            value={d.heading || ''}
            onChange={(e) => setData({ heading: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
          />
          <input
            placeholder="Subtitle"
            value={d.subtitle || ''}
            onChange={(e) => setData({ subtitle: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Button Label"
              value={d.buttonLabel || ''}
              onChange={(e) => setData({ buttonLabel: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            />
            <input
              placeholder="Target (e.g. tab:find_blood)"
              value={d.buttonTarget || ''}
              onChange={(e) => setData({ buttonTarget: e.target.value })}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
            />
          </div>
        </div>
      )}

      {block.type === 'embedded_form' && (
        <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
          <label className="text-[11px] font-medium text-[var(--text-muted)]">Select Form</label>
          <select
            value={d.formId || ''}
            onChange={(e) => setData({ formId: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            <option value="">Choose a form...</option>
            {forms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.title} ({f.slug})
              </option>
            ))}
          </select>
        </div>
      )}

      {block.type === 'embedded_directory' && (
        <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
          <label className="text-[11px] font-medium text-[var(--text-muted)]">Select Directory</label>
          <select
            value={d.collectionId || ''}
            onChange={(e) => setData({ collectionId: e.target.value })}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            <option value="">Choose a directory...</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.slug})
              </option>
            ))}
          </select>
        </div>
      )}

      {block.type === 'spacer_divider' && (
        <label className="flex items-center gap-2 text-xs pt-2 border-t border-[var(--border-subtle)]">
          <input
            type="checkbox"
            checked={Boolean(d.showLine)}
            onChange={(e) => setData({ showLine: e.target.checked })}
            className="accent-[var(--accent-primary)]"
          />
          <span>Show horizontal divider line</span>
        </label>
      )}
    </div>
  );
};

export const PagesBlockBuilderPanel: React.FC<{
  draft: StudioContentBundle;
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onOpenInlineEditor: (pageSlug: string) => void;
  canEdit: boolean;
  canDelete: boolean;
}> = ({ draft, onUpdateDraft, onOpenInlineEditor, canEdit, canDelete }) => {
  const [selectedPageId, setSelectedPageId] = useState<string>(draft.customPages[0]?.id || '');
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [showAddBlock, setShowAddBlock] = useState(false);
  const [dragBlockIdx, setDragBlockIdx] = useState<number | null>(null);
  const [dragOverBlockIdx, setDragOverBlockIdx] = useState<number | null>(null);

  const activePage =
    draft.customPages.find((p) => p.id === selectedPageId) || draft.customPages[0] || null;

  const createPage = () => {
    const id = `page-${Date.now()}`;
    const next: CustomPage = {
      id,
      slug: `new-page-${draft.customPages.length + 1}`,
      title: `New Custom Page ${draft.customPages.length + 1}`,
      seoTitle: '',
      seoDescription: '',
      visibility: 'public',
      isPublished: true,
      blocks: [BLOCK_TEMPLATES[0].createDefault()],
      updatedAt: new Date().toISOString(),
    };
    onUpdateDraft((prev) => ({ ...prev, customPages: [...prev.customPages, next] }));
    setSelectedPageId(id);
  };

  const updatePage = (patch: Partial<CustomPage>) => {
    if (!activePage) return;
    onUpdateDraft((prev) => ({
      ...prev,
      customPages: prev.customPages.map((p) =>
        p.id === activePage.id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
  };

  const addBlock = (templateType: string) => {
    if (!activePage) return;
    const tpl = BLOCK_TEMPLATES.find((t) => t.type === templateType);
    if (!tpl) return;
    const blk = tpl.createDefault();
    updatePage({ blocks: [...activePage.blocks, blk] });
    setExpandedBlockId(blk.id);
    setShowAddBlock(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Page list */}
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Custom Pages</h3>
          {canEdit && (
            <button
              type="button"
              onClick={createPage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>New Page</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
          {draft.customPages.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-muted)]">
              No custom pages yet. Click New Page to start building.
            </div>
          ) : (
            draft.customPages.map((page) => {
              const selected = activePage?.id === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => setSelectedPageId(page.id)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selected
                      ? 'bg-[var(--accent-primary)]/10 text-[var(--text-primary)]'
                      : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                  }`}
                >
                  <p className="text-xs font-semibold truncate">{page.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 font-mono truncate">
                    /{page.slug} · {page.blocks.length} blocks · {page.visibility}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Block editor */}
      <div className="lg:col-span-8 space-y-4">
        {!activePage ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center text-sm text-[var(--text-muted)]">
            Select a page on the left to edit blocks or create a new one.
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{activePage.title}</h3>
                  <p className="text-[11px] text-[var(--text-muted)] font-mono">
                    Route: /?tab=page:{activePage.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenInlineEditor(activePage.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Edit Live</span>
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDraft((prev) => ({
                          ...prev,
                          customPages: prev.customPages.filter((p) => p.id !== activePage.id),
                        }));
                        setSelectedPageId('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[var(--text-muted)]">Page Title</label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={activePage.title}
                    onChange={(e) => updatePage({ title: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[var(--text-muted)]">URL Slug</label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={activePage.slug}
                    onChange={(e) => updatePage({ slug: slugifyTitle(e.target.value) || activePage.slug })}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[var(--text-muted)]">Visibility</label>
                  <select
                    disabled={!canEdit}
                    value={activePage.visibility}
                    onChange={(e) => updatePage({ visibility: e.target.value as PageVisibility })}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                  >
                    <option value="public">Public (Anyone)</option>
                    <option value="donors">Signed-in Donors</option>
                    <option value="staff">Staff Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="SEO Meta Title (optional)"
                  value={activePage.seoTitle || ''}
                  onChange={(e) => updatePage({ seoTitle: e.target.value })}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                />
                <input
                  placeholder="SEO Description (optional)"
                  value={activePage.seoDescription || ''}
                  onChange={(e) => updatePage({ seoDescription: e.target.value })}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Page Blocks ({activePage.blocks.length})
              </p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setShowAddBlock((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Block</span>
                </button>
              )}
            </div>

            {showAddBlock && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {BLOCK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.type}
                    type="button"
                    onClick={() => addBlock(tpl.type)}
                    className="text-left rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 hover:border-[var(--accent-primary)] transition-colors"
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{tpl.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                      {tpl.description}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              {activePage.blocks.map((block, idx) => {
                const expanded = expandedBlockId === block.id;
                const isDragging = dragBlockIdx === idx;
                const isDragOver =
                  dragOverBlockIdx === idx && dragBlockIdx !== null && dragBlockIdx !== idx;
                return (
                  <div
                    key={block.id}
                    draggable={canEdit}
                    onDragStart={(e) => {
                      if (!canEdit) return;
                      setDragBlockIdx(idx);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(idx));
                    }}
                    onDragOver={(e) => {
                      if (!canEdit || dragBlockIdx === null) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverBlockIdx !== idx) setDragOverBlockIdx(idx);
                    }}
                    onDragLeave={() => {
                      if (dragOverBlockIdx === idx) setDragOverBlockIdx(null);
                    }}
                    onDrop={(e) => {
                      if (!canEdit) return;
                      e.preventDefault();
                      const from =
                        dragBlockIdx !== null
                          ? dragBlockIdx
                          : Number(e.dataTransfer.getData('text/plain'));
                      if (Number.isFinite(from) && from !== idx) {
                        updatePage({ blocks: move(activePage.blocks, from, idx) });
                      }
                      setDragBlockIdx(null);
                      setDragOverBlockIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragBlockIdx(null);
                      setDragOverBlockIdx(null);
                    }}
                    className={`rounded-xl border bg-[var(--bg-surface)] overflow-hidden transition-all ${
                      isDragging ? 'opacity-45' : ''
                    } ${
                      isDragOver
                        ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {canEdit && (
                          <span
                            className="text-[var(--text-muted)] cursor-grab active:cursor-grabbing shrink-0"
                            title="Drag to reorder block"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedBlockId(expanded ? null : block.id)}
                          className="flex-1 text-left min-w-0"
                        >
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {block.label}
                            {block.hidden && (
                              <span className="ml-2 font-normal text-amber-600 dark:text-amber-400">
                                Hidden
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] font-mono">{block.type}</p>
                        </button>
                      </div>

                      {canEdit && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => updatePage({ blocks: move(activePage.blocks, idx, idx - 1) })}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePage({ blocks: move(activePage.blocks, idx, idx + 1) })}
                            disabled={idx === activePage.blocks.length - 1}
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const copy = { ...structuredClone(block), id: `blk-${Date.now()}` };
                              const list = [...activePage.blocks];
                              list.splice(idx + 1, 0, copy);
                              updatePage({ blocks: list });
                            }}
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                            aria-label="Duplicate block"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePage({
                                blocks: activePage.blocks.map((b) =>
                                  b.id === block.id ? { ...b, hidden: !b.hidden } : b
                                ),
                              })
                            }
                            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                            aria-label="Toggle visibility"
                          >
                            {block.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePage({ blocks: activePage.blocks.filter((b) => b.id !== block.id) })
                            }
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                            aria-label="Delete block"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {expanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)]">
                        <BlockDataEditor
                          block={block}
                          forms={draft.customForms}
                          collections={draft.customCollections}
                          onChange={(nextBlock) =>
                            updatePage({
                              blocks: activePage.blocks.map((b) =>
                                b.id === block.id ? nextBlock : b
                              ),
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const NavigationBuilderPanel: React.FC<{
  navigation: NavigationConfig;
  customPages: CustomPage[];
  onChange: (next: NavigationConfig) => void;
}> = ({ navigation, customPages, onChange }) => {
  const [section, setSection] = useState<'headerLinks' | 'mobileLinks' | 'footer'>('headerLinks');

  const renderLinkRows = (
    items: NavMenuItem[],
    updateList: (next: NavMenuItem[]) => void
  ) => (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
        >
          <input
            value={item.label}
            onChange={(e) =>
              updateList(items.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x)))
            }
            placeholder="Menu Label"
            className="md:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
          />
          <select
            value={item.targetType}
            onChange={(e) =>
              updateList(
                items.map((x) =>
                  x.id === item.id ? { ...x, targetType: e.target.value as any } : x
                )
              )
            }
            className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
          >
            <option value="internal_tab">Built-in Tab</option>
            <option value="custom_page">Custom Page</option>
            <option value="external_url">External URL</option>
          </select>
          {item.targetType === 'custom_page' ? (
            <select
              value={item.targetValue}
              onChange={(e) =>
                updateList(
                  items.map((x) => (x.id === item.id ? { ...x, targetValue: e.target.value } : x))
                )
              }
              className="md:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono"
            >
              {customPages.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title} ({p.slug})
                </option>
              ))}
            </select>
          ) : (
            <input
              value={item.targetValue}
              onChange={(e) =>
                updateList(
                  items.map((x) => (x.id === item.id ? { ...x, targetValue: e.target.value } : x))
                )
              }
              placeholder={item.targetType === 'external_url' ? 'https://...' : 'home, find_blood...'}
              className="md:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono"
            />
          )}
          <select
            value={item.visibleTo}
            onChange={(e) =>
              updateList(
                items.map((x) => (x.id === item.id ? { ...x, visibleTo: e.target.value as any } : x))
              )
            }
            className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
          >
            <option value="all">Everyone</option>
            <option value="guests">Guests Only</option>
            <option value="donors">Donors Only</option>
            <option value="staff">Staff Only</option>
          </select>
          <div className="md:col-span-2 flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => updateList(move(items, idx, idx - 1))}
              disabled={idx === 0}
              className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateList(move(items, idx, idx + 1))}
              disabled={idx === items.length - 1}
              className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateList(items.filter((x) => x.id !== item.id))}
              className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          updateList([
            ...items,
            {
              id: `nav-${Date.now()}`,
              label: 'New Link',
              targetType: customPages[0] ? 'custom_page' : 'internal_tab',
              targetValue: customPages[0]?.slug || 'home',
              visibleTo: 'all',
            },
          ])
        }
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add menu link</span>
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {[
          { id: 'headerLinks', label: 'Top Header Menu' },
          { id: 'mobileLinks', label: 'Mobile Menu' },
          { id: 'footer', label: 'Footer Columns' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id as any)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              section === tab.id
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        {section === 'headerLinks' &&
          renderLinkRows(navigation.headerLinks, (next) =>
            onChange({ ...navigation, headerLinks: next })
          )}
        {section === 'mobileLinks' &&
          renderLinkRows(navigation.mobileLinks, (next) =>
            onChange({ ...navigation, mobileLinks: next })
          )}
        {section === 'footer' && (
          <div className="space-y-6">
            {navigation.footerColumns.map((col, colIdx) => (
              <div key={col.id} className="space-y-3 pb-5 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <input
                    value={col.heading}
                    onChange={(e) =>
                      onChange({
                        ...navigation,
                        footerColumns: navigation.footerColumns.map((c, i) =>
                          i === colIdx ? { ...c, heading: e.target.value } : c
                        ),
                      })
                    }
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...navigation,
                        footerColumns: navigation.footerColumns.filter((c) => c.id !== col.id),
                      })
                    }
                    className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
                    aria-label="Remove column"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {renderLinkRows(col.links, (nextLinks) =>
                  onChange({
                    ...navigation,
                    footerColumns: navigation.footerColumns.map((c, i) =>
                      i === colIdx ? { ...c, links: nextLinks } : c
                    ),
                  })
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...navigation,
                  footerColumns: [
                    ...navigation.footerColumns,
                    { id: `fcol-${Date.now()}`, heading: 'New Column', links: [] },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Footer Column</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const FeatureFlagsPanel: React.FC<{
  flags: FeatureFlagConfig[];
  onChange: (next: FeatureFlagConfig[]) => void;
}> = ({ flags, onChange }) => {
  const modeColors: Record<FeatureMode, string> = {
    live: 'text-emerald-600 dark:text-emerald-400',
    hidden: 'text-slate-500 dark:text-slate-400',
    staff_only: 'text-blue-600 dark:text-blue-400',
    maintenance: 'text-amber-600 dark:text-amber-400',
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Site Module Switchboard</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Turn any website feature live, hidden, staff-only, or into maintenance mode without deploying code.
          </p>
        </div>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {flags.map((flag) => (
          <div key={flag.key} className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[var(--text-primary)]">{flag.label}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className={`font-medium capitalize ${modeColors[flag.mode]}`}>
                  {flag.mode.replace('_', ' ')}
                </span>
                {flag.protectedCore && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                    <span className="text-[11px] text-[var(--text-muted)]">Core emergency path</span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">{flag.description}</p>
              {flag.mode === 'maintenance' && (
                <input
                  value={flag.maintenanceMessage}
                  onChange={(e) =>
                    onChange(
                      flags.map((f) =>
                        f.key === flag.key ? { ...f, maintenanceMessage: e.target.value } : f
                      )
                    )
                  }
                  placeholder="Custom maintenance message shown to visitors..."
                  className="mt-2 w-full max-w-lg rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                />
              )}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] shrink-0">
              {(['live', 'staff_only', 'maintenance', 'hidden'] as FeatureMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    onChange(
                      flags.map((f) =>
                        f.key === flag.key
                          ? { ...f, mode, updatedAt: new Date().toISOString() }
                          : f
                      )
                    )
                  }
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                    flag.mode === mode
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode === 'staff_only' ? 'Staff' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MediaLibraryPanel: React.FC<{
  assets: MediaAssetItem[];
  accessToken?: string | null;
  onAddAsset: (asset: { name: string; url: string; mimeType?: string; sizeBytes?: number; tags?: string[] }) => Promise<void>;
  onDeleteAsset: (id: string) => Promise<void>;
}> = ({ assets, accessToken, onAddAsset, onDeleteAsset }) => {
  const [search, setSearch] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const [manualName, setManualName] = useState('');
  const [uploading, setUploading] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (a) => a.name.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [assets, search]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadMediaFile(file, 'cms', accessToken);
      if (res.url) {
        await onAddAsset({
          name: file.name,
          url: res.url,
          mimeType: file.type,
          sizeBytes: file.size,
          tags: ['uploaded'],
        });
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assets..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs w-48"
            />
          </div>
          <input
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="Asset name"
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs w-36"
          />
          <input
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="Or paste safe image URL"
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs flex-1 min-w-[180px]"
          />
          <button
            type="button"
            onClick={async () => {
              const safe = sanitizeSafeUrl(manualUrl);
              if (!safe) return;
              await onAddAsset({ name: manualName || 'External Image', url: safe });
              setManualName('');
              setManualUrl('');
            }}
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:border-[var(--accent-primary)]"
          >
            Add URL
          </button>
        </div>

        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-2">
          <ImageIcon className="w-7 h-7 mx-auto text-[var(--text-muted)]" />
          <p className="text-sm font-medium text-[var(--text-primary)]">Media Library is Empty</p>
          <p className="text-xs text-[var(--text-muted)]">Upload images or register URLs to reuse them across custom pages and campaigns.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col"
            >
              <img
                src={sanitizeSafeUrl(asset.url)}
                alt={asset.name}
                referrerPolicy="no-referrer"
                className="w-full h-32 object-cover bg-[var(--bg-canvas)]"
              />
              <div className="p-3 space-y-2">
                <p className="text-xs font-medium text-[var(--text-primary)] truncate">{asset.name}</p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(asset.url)}
                    className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteAsset(asset.id)}
                    className="text-[11px] text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
