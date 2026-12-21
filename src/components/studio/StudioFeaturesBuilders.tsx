import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Download,
  Inbox,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AutomationRule,
  AutomationTriggerEvent,
  CollectionFieldDef,
  CollectionFieldType,
  CollectionItem,
  CustomCollection,
  CustomForm,
  FormFieldDef,
  FormFieldType,
  FormSubmission,
  NotificationTemplate,
  ScheduledCampaign,
  StudioContentBundle,
  SubmissionStatus,
} from '../../types/studio';
import { escapeCsvValue, parseCsvRows, slugifyTitle } from '../../utils/studioSecurity';

const FORM_FIELD_TYPES: FormFieldType[] = [
  'short_text',
  'long_text',
  'email',
  'phone',
  'number',
  'dropdown',
  'multi_select',
  'radio',
  'checkbox',
  'date',
  'blood_group',
  'rating',
  'consent',
  'section_header',
];

const COLLECTION_FIELD_TYPES: CollectionFieldType[] = [
  'text',
  'number',
  'date',
  'tag',
  'phone',
  'email',
  'url',
  'boolean',
  'notes',
];

export const FormsAndInboxPanel: React.FC<{
  draft: StudioContentBundle;
  submissions: FormSubmission[];
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onUpdateSubmission: (id: string, status: SubmissionStatus, internalNotes?: string) => Promise<void>;
  onDeleteSubmission: (id: string) => Promise<void>;
}> = ({ draft, submissions, onUpdateDraft, onUpdateSubmission, onDeleteSubmission }) => {
  const [subTab, setSubTab] = useState<'builder' | 'inbox'>('builder');
  const [selectedFormId, setSelectedFormId] = useState<string>(draft.customForms[0]?.id || '');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubmissionStatus>('ALL');

  const activeForm =
    draft.customForms.find((f) => f.id === selectedFormId) || draft.customForms[0] || null;

  const createForm = () => {
    const id = `form-${Date.now()}`;
    const next: CustomForm = {
      id,
      slug: `custom-form-${draft.customForms.length + 1}`,
      title: `New Form ${draft.customForms.length + 1}`,
      description: 'Collect responses safely without writing code.',
      accessMode: 'public',
      submitLabel: 'Submit',
      confirmationMessage: 'Thank you! Your response has been received.',
      isActive: true,
      notifyStaff: true,
      updatedAt: new Date().toISOString(),
      fields: [{ id: `fld-${Date.now()}`, type: 'short_text', label: 'Full Name', required: true }],
    };
    onUpdateDraft((prev) => ({ ...prev, customForms: [...prev.customForms, next] }));
    setSelectedFormId(id);
  };

  const updateForm = (patch: Partial<CustomForm>) => {
    if (!activeForm) return;
    onUpdateDraft((prev) => ({
      ...prev,
      customForms: prev.customForms.map((f) =>
        f.id === activeForm.id ? { ...f, ...patch, updatedAt: new Date().toISOString() } : f
      ),
    }));
  };

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.formTitle.toLowerCase().includes(q) ||
        JSON.stringify(s.data).toLowerCase().includes(q) ||
        (s.submittedByEmail || '').toLowerCase().includes(q)
      );
    });
  }, [submissions, search, statusFilter]);

  const exportCsv = () => {
    const headers = ['ID', 'Form', 'Status', 'Submitter', 'Date', 'Data'];
    const rows = filteredSubs.map((s) =>
      [s.id, s.formTitle, s.status, s.submittedByEmail || 'Anonymous', s.createdAt, s.data]
        .map(escapeCsvValue)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form-submissions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <button
          type="button"
          onClick={() => setSubTab('builder')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium ${
            subTab === 'builder' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-muted)]'
          }`}
        >
          Forms Builder ({draft.customForms.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('inbox')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
            subTab === 'inbox' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-muted)]'
          }`}
        >
          <Inbox className="w-3.5 h-3.5" />
          <span>Submission Inbox ({submissions.length})</span>
        </button>
      </div>

      {subTab === 'builder' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Forms</h3>
              <button
                type="button"
                onClick={createForm}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Form</span>
              </button>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
              {draft.customForms.map((form) => (
                <button
                  key={form.id}
                  type="button"
                  onClick={() => setSelectedFormId(form.id)}
                  className={`w-full text-left px-4 py-3 ${
                    activeForm?.id === form.id ? 'bg-[var(--accent-primary)]/10' : ''
                  }`}
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{form.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
                    {form.fields.length} fields · {form.isActive ? 'Active' : 'Closed'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {!activeForm ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--text-muted)]">
                Create or select a form to edit fields.
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={activeForm.title}
                    onChange={(e) => updateForm({ title: e.target.value })}
                    placeholder="Form Title"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={activeForm.accessMode}
                      onChange={(e) => updateForm({ accessMode: e.target.value as any })}
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs"
                    >
                      <option value="public">Public (Anyone)</option>
                      <option value="signed_in">Signed-in Users</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => updateForm({ isActive: !activeForm.isActive })}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border ${
                        activeForm.isActive
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {activeForm.isActive ? 'Active' : 'Closed'}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={activeForm.description}
                  onChange={(e) => updateForm({ description: e.target.value })}
                  placeholder="Form Description"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={activeForm.submitLabel}
                    onChange={(e) => updateForm({ submitLabel: e.target.value })}
                    placeholder="Submit Button Label"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                  />
                  <input
                    value={activeForm.confirmationMessage}
                    onChange={(e) => updateForm({ confirmationMessage: e.target.value })}
                    placeholder="Confirmation message after submit"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold">Form Fields</h4>
                    <button
                      type="button"
                      onClick={() => {
                        const fld: FormFieldDef = {
                          id: `fld-${Date.now()}`,
                          type: 'short_text',
                          label: 'New Field',
                          required: false,
                        };
                        updateForm({ fields: [...activeForm.fields, fld] });
                      }}
                      className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      + Add Field
                    </button>
                  </div>

                  {activeForm.fields.map((fld, idx) => (
                    <div
                      key={fld.id}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          value={fld.label}
                          onChange={(e) =>
                            updateForm({
                              fields: activeForm.fields.map((x) =>
                                x.id === fld.id ? { ...x, label: e.target.value } : x
                              ),
                            })
                          }
                          placeholder="Field label"
                          className="sm:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={fld.type}
                          onChange={(e) =>
                            updateForm({
                              fields: activeForm.fields.map((x) =>
                                x.id === fld.id ? { ...x, type: e.target.value as FormFieldType } : x
                              ),
                            })
                          }
                          className="sm:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono"
                        >
                          {FORM_FIELD_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <label className="sm:col-span-2 flex items-center gap-1.5 text-[11px]">
                          <input
                            type="checkbox"
                            checked={Boolean(fld.required)}
                            onChange={(e) =>
                              updateForm({
                                fields: activeForm.fields.map((x) =>
                                  x.id === fld.id ? { ...x, required: e.target.checked } : x
                                ),
                              })
                            }
                            className="accent-[var(--accent-primary)]"
                          />
                          Required
                        </label>
                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const copy = [...activeForm.fields];
                              [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                              updateForm({ fields: copy });
                            }}
                            className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeForm.fields.length - 1}
                            onClick={() => {
                              const copy = [...activeForm.fields];
                              [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                              updateForm({ fields: copy });
                            }}
                            className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateForm({ fields: activeForm.fields.filter((x) => x.id !== fld.id) })
                            }
                            className="p-1 rounded text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      {(fld.type === 'dropdown' || fld.type === 'multi_select' || fld.type === 'radio') && (
                        <input
                          value={(fld.options ?? []).join(', ')}
                          onChange={(e) =>
                            updateForm({
                              fields: activeForm.fields.map((x) =>
                                x.id === fld.id
                                  ? {
                                      ...x,
                                      options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                                    }
                                  : x
                              ),
                            })
                          }
                          placeholder="Comma-separated options (e.g. Option A, Option B)"
                          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search responses..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs w-52"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="new">New</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
            {filteredSubs.length === 0 ? (
              <div className="p-10 text-center text-xs text-[var(--text-muted)]">
                No form submissions match your filter.
              </div>
            ) : (
              filteredSubs.map((sub) => (
                <div key={sub.id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">{sub.formTitle}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">·</span>
                      <span className="text-[var(--text-muted)]">{sub.submittedByEmail || 'Public visitor'}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">·</span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        {new Date(sub.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={sub.status}
                        onChange={(e) => void onUpdateSubmission(sub.id, e.target.value as SubmissionStatus)}
                        className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px]"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="approved">Approved</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void onDeleteSubmission(sub.id)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded"
                        aria-label="Move submission to recycle bin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-2.5 text-xs font-mono text-[var(--text-primary)] overflow-x-auto">
                    {JSON.stringify(sub.data)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const CustomDirectoriesPanel: React.FC<{
  draft: StudioContentBundle;
  collectionItems: CollectionItem[];
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onAddItem: (collectionId: string, data: Record<string, any>) => Promise<void>;
  onDeleteItem: (collectionId: string, itemId: string) => Promise<void>;
  onImportRows: (collectionId: string, rows: Array<Record<string, any>>) => Promise<void>;
}> = ({ draft, collectionItems, onUpdateDraft, onAddItem, onDeleteItem, onImportRows }) => {
  const [selectedId, setSelectedId] = useState<string>(draft.customCollections[0]?.id || '');
  const [newEntry, setNewEntry] = useState<Record<string, any>>({});

  const activeCol =
    draft.customCollections.find((c) => c.id === selectedId) || draft.customCollections[0] || null;
  const colItems = activeCol
    ? collectionItems.filter((i) => i.collectionId === activeCol.id)
    : [];

  const createDirectory = () => {
    const id = `col-${Date.now()}`;
    const col: CustomCollection = {
      id,
      slug: `directory-${draft.customCollections.length + 1}`,
      title: `New Directory ${draft.customCollections.length + 1}`,
      description: 'Searchable data list embeddable on any custom page.',
      displayMode: 'card_grid',
      visibility: 'public',
      primaryFieldKey: 'name',
      updatedAt: new Date().toISOString(),
      fields: [
        { id: `cf-${Date.now()}`, key: 'name', label: 'Name', type: 'text', searchable: true, required: true },
        { id: `cf-${Date.now() + 1}`, key: 'category', label: 'Category', type: 'tag', filterable: true },
      ],
    };
    onUpdateDraft((prev) => ({ ...prev, customCollections: [...prev.customCollections, col] }));
    setSelectedId(id);
  };

  const updateCol = (patch: Partial<CustomCollection>) => {
    if (!activeCol) return;
    onUpdateDraft((prev) => ({
      ...prev,
      customCollections: prev.customCollections.map((c) =>
        c.id === activeCol.id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeCol) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvRows(text);
    if (rows.length > 0) await onImportRows(activeCol.id, rows);
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Custom Directories</h3>
          <button
            type="button"
            onClick={createDirectory}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New List</span>
          </button>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden">
          {draft.customCollections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                setSelectedId(col.id);
                setNewEntry({});
              }}
              className={`w-full text-left px-4 py-3 ${
                activeCol?.id === col.id ? 'bg-[var(--accent-primary)]/10' : ''
              }`}
            >
              <p className="text-xs font-semibold truncate">{col.title}</p>
              <p className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
                {collectionItems.filter((i) => i.collectionId === col.id).length} entries · {col.displayMode}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 space-y-4">
        {activeCol && (
          <>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  value={activeCol.title}
                  onChange={(e) => updateCol({ title: e.target.value, slug: slugifyTitle(e.target.value) || activeCol.slug })}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
                />
                <select
                  value={activeCol.displayMode}
                  onChange={(e) => updateCol({ displayMode: e.target.value as any })}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  <option value="card_grid">Card Grid</option>
                  <option value="table">Compact Table</option>
                  <option value="accordion">Accordion List</option>
                </select>
                <select
                  value={activeCol.visibility}
                  onChange={(e) => updateCol({ visibility: e.target.value as any })}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  <option value="public">Public</option>
                  <option value="donors">Donors Only</option>
                  <option value="staff">Staff Only</option>
                </select>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold">Columns / Fields</p>
                  <button
                    type="button"
                    onClick={() => {
                      const f: CollectionFieldDef = {
                        id: `cf-${Date.now()}`,
                        key: `field_${activeCol.fields.length + 1}`,
                        label: 'New Field',
                        type: 'text',
                        searchable: true,
                      };
                      updateCol({ fields: [...activeCol.fields, f] });
                    }}
                    className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    + Add Column
                  </button>
                </div>
                {activeCol.fields.map((fld) => (
                  <div key={fld.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      value={fld.label}
                      onChange={(e) =>
                        updateCol({
                          fields: activeCol.fields.map((x) =>
                            x.id === fld.id ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                      className="col-span-5 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs"
                    />
                    <select
                      value={fld.type}
                      onChange={(e) =>
                        updateCol({
                          fields: activeCol.fields.map((x) =>
                            x.id === fld.id ? { ...x, type: e.target.value as CollectionFieldType } : x
                          ),
                        })
                      }
                      className="col-span-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-mono"
                    >
                      {COLLECTION_FIELD_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateCol({ fields: activeCol.fields.filter((x) => x.id !== fld.id) })
                      }
                      className="col-span-3 justify-self-end p-1 text-red-500 hover:bg-red-500/10 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add entry & CSV import */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-semibold">Entries ({colItems.length})</h4>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium cursor-pointer hover:border-[var(--accent-primary)]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import CSV</span>
                  <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvUpload} />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {activeCol.fields.map((fld) => (
                  <input
                    key={fld.id}
                    placeholder={fld.label}
                    value={newEntry[fld.key] ?? ''}
                    onChange={(e) => setNewEntry((prev) => ({ ...prev, [fld.key]: e.target.value }))}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                  />
                ))}
                <button
                  type="button"
                  onClick={async () => {
                    await onAddItem(activeCol.id, newEntry);
                    setNewEntry({});
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
                >
                  + Add Entry
                </button>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-1">
                {colItems.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-medium">
                      {String(item.data[activeCol.primaryFieldKey] || Object.values(item.data)[0] || item.id)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void onDeleteItem(activeCol.id, item.id)}
                      className="text-red-500 hover:underline text-[11px] shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const CampaignsManagerPanel: React.FC<{
  campaigns: ScheduledCampaign[];
  onChange: (next: ScheduledCampaign[]) => void;
}> = ({ campaigns, onChange }) => {
  const addCampaign = () => {
    const next: ScheduledCampaign = {
      id: `cmp-${Date.now()}`,
      title: 'Upcoming Blood Drive',
      message: 'Join us this Friday at SZMC Auditorium starting at 9:00 AM.',
      ctaLabel: 'View Camps',
      ctaTargetType: 'internal_tab',
      ctaTargetValue: 'camps',
      placement: 'banner',
      tone: 'info',
      audience: 'all',
      targetPages: ['all'],
      dwellSeconds: 10,
      frequencyCap: 'once_per_session',
      isActive: true,
      updatedAt: new Date().toISOString(),
    };
    onChange([next, ...campaigns]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Scheduled Banners, Slide-Ins &amp; Popups</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Configure start/end dates, audience targeting, dwell delay, and frequency caps.
          </p>
        </div>
        <button
          type="button"
          onClick={addCampaign}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Campaign</span>
        </button>
      </div>

      <div className="space-y-3">
        {campaigns.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--text-muted)]">
            No scheduled banners or popups yet.
          </div>
        ) : (
          campaigns.map((cmp) => (
            <div key={cmp.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  value={cmp.title}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, title: e.target.value } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold flex-1 min-w-[200px]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, isActive: !x.isActive } : x)))
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      cmp.isActive
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {cmp.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(campaigns.filter((x) => x.id !== cmp.id))}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <input
                value={cmp.message}
                onChange={(e) =>
                  onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, message: e.target.value } : x)))
                }
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select
                  value={cmp.placement}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, placement: e.target.value as any } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
                >
                  <option value="banner">Top Banner</option>
                  <option value="slide_in">Slide-In Card</option>
                  <option value="modal">Center Modal</option>
                </select>
                <select
                  value={cmp.tone}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, tone: e.target.value as any } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
                >
                  <option value="info">Info</option>
                  <option value="urgent">Urgent</option>
                  <option value="success">Success</option>
                </select>
                <select
                  value={cmp.audience}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, audience: e.target.value as any } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
                >
                  <option value="all">Everyone</option>
                  <option value="guests">Guests Only</option>
                  <option value="donors">Signed-in Donors</option>
                </select>
                <select
                  value={cmp.frequencyCap}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, frequencyCap: e.target.value as any } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs"
                >
                  <option value="once_per_session">Once / Session</option>
                  <option value="once_per_day">Once / Day</option>
                  <option value="always">Every View</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  placeholder="CTA Label"
                  value={cmp.ctaLabel || ''}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, ctaLabel: e.target.value } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                />
                <input
                  placeholder="Target (e.g. camps)"
                  value={cmp.ctaTargetValue || ''}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, ctaTargetValue: e.target.value } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  type="number"
                  min={0}
                  max={120}
                  placeholder="Delay (s)"
                  value={cmp.dwellSeconds}
                  onChange={(e) =>
                    onChange(campaigns.map((x) => (x.id === cmp.id ? { ...x, dwellSeconds: Number(e.target.value) || 0 } : x)))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  placeholder="Pages (all or comma list)"
                  value={cmp.targetPages.join(', ')}
                  onChange={(e) =>
                    onChange(
                      campaigns.map((x) =>
                        x.id === cmp.id
                          ? { ...x, targetPages: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }
                          : x
                      )
                    )
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const AutomationsPanel: React.FC<{
  draft: StudioContentBundle;
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onTestRule: (ruleId: string) => Promise<void>;
}> = ({ draft, onUpdateDraft, onTestRule }) => {
  const addTemplate = () => {
    const tpl: NotificationTemplate = {
      id: `tpl-${Date.now()}`,
      name: 'New Alert Template',
      titleTemplate: 'Alert: {{form_title}}',
      bodyTemplate: 'Submitted by {{submitter}}.',
      type: 'system',
      updatedAt: new Date().toISOString(),
    };
    onUpdateDraft((prev) => ({
      ...prev,
      notificationTemplates: [...prev.notificationTemplates, tpl],
    }));
  };

  const addRule = () => {
    const rule: AutomationRule = {
      id: `rule-${Date.now()}`,
      name: 'New Automation Rule',
      triggerEvent: 'form_submitted',
      enabled: true,
      templateId: draft.notificationTemplates[0]?.id || '',
      channel: 'admin_inbox',
      updatedAt: new Date().toISOString(),
    };
    onUpdateDraft((prev) => ({
      ...prev,
      automationRules: [...prev.automationRules, rule],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Automation Rules</h3>
          <button
            type="button"
            onClick={addRule}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Rule</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {draft.automationRules.map((rule) => (
            <div key={rule.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  value={rule.name}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      automationRules: prev.automationRules.map((r) =>
                        r.id === rule.id ? { ...r, name: e.target.value } : r
                      ),
                    }))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold flex-1 min-w-[180px]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onTestRule(rule.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:border-[var(--accent-primary)]"
                  >
                    <Play className="w-3 h-3" />
                    <span>Test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        automationRules: prev.automationRules.map((r) =>
                          r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                        ),
                      }))
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                      rule.enabled
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {rule.enabled ? 'Enabled' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        automationRules: prev.automationRules.filter((r) => r.id !== rule.id),
                      }))
                    }
                    className="p-1.5 text-red-500 hover:bg-red-500/10 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={rule.triggerEvent}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      automationRules: prev.automationRules.map((r) =>
                        r.id === rule.id
                          ? { ...r, triggerEvent: e.target.value as AutomationTriggerEvent }
                          : r
                      ),
                    }))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  <option value="form_submitted">When Form Submitted</option>
                  <option value="blood_request_created">When Blood Request Posted</option>
                  <option value="donation_submitted">When Donation Logged</option>
                  <option value="camp_created">When Camp Created</option>
                  <option value="donor_registered">When Donor Registered</option>
                </select>
                <select
                  value={rule.templateId}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      automationRules: prev.automationRules.map((r) =>
                        r.id === rule.id ? { ...r, templateId: e.target.value } : r
                      ),
                    }))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  {draft.notificationTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={rule.channel}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      automationRules: prev.automationRules.map((r) =>
                        r.id === rule.id ? { ...r, channel: e.target.value as any } : r
                      ),
                    }))
                  }
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                >
                  <option value="admin_inbox">Admin Inbox Alert</option>
                  <option value="in_app_broadcast">In-App Broadcast</option>
                  <option value="webhook">HTTPS Webhook</option>
                </select>
              </div>
              {rule.channel === 'webhook' && (
                <input
                  value={rule.webhookUrl || ''}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      automationRules: prev.automationRules.map((r) =>
                        r.id === rule.id ? { ...r, webhookUrl: e.target.value } : r
                      ),
                    }))
                  }
                  placeholder="https://example.com/webhook (public HTTPS only)"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-mono"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">Notification Templates</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Supports safe placeholders: {'{{donor_name}}'}, {'{{blood_group}}'}, {'{{hospital}}'}, {'{{units}}'}, {'{{form_title}}'}, {'{{submitter}}'}
            </p>
          </div>
          <button
            type="button"
            onClick={addTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>New Template</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {draft.notificationTemplates.map((tpl) => (
            <div key={tpl.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <input
                  value={tpl.name}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      notificationTemplates: prev.notificationTemplates.map((t) =>
                        t.id === tpl.id ? { ...t, name: e.target.value } : t
                      ),
                    }))
                  }
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold flex-1"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      notificationTemplates: prev.notificationTemplates.filter((t) => t.id !== tpl.id),
                    }))
                  }
                  className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                value={tpl.titleTemplate}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    notificationTemplates: prev.notificationTemplates.map((t) =>
                      t.id === tpl.id ? { ...t, titleTemplate: e.target.value } : t
                    ),
                  }))
                }
                placeholder="Title template"
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
              <textarea
                rows={2}
                value={tpl.bodyTemplate}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    notificationTemplates: prev.notificationTemplates.map((t) =>
                      t.id === tpl.id ? { ...t, bodyTemplate: e.target.value } : t
                    ),
                  }))
                }
                placeholder="Body template"
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
