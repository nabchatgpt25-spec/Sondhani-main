import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  Phone,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CollectionItem,
  CustomCollection,
  CustomForm,
  CustomPage,
  PageBlockItem,
  ScheduledCampaign,
} from '../../types/studio';
import { sanitizeSafeUrl } from '../../utils/studioSecurity';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function navigateTarget(
  target: string | undefined,
  onNavigate: (tab: string) => void
) {
  if (!target) return;
  if (target.startsWith('#')) {
    const el = document.getElementById(target.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (target.startsWith('tab:')) {
    onNavigate(target.slice(4));
    return;
  }
  if (target.startsWith('page:')) {
    onNavigate(target);
    return;
  }
  const safe = sanitizeSafeUrl(target);
  if (safe && (safe.startsWith('https:') || safe.startsWith('http:') || safe.startsWith('mailto:') || safe.startsWith('tel:'))) {
    window.location.href = safe;
  }
}

export const ModuleMaintenanceNotice: React.FC<{
  title: string;
  message: string;
  mode: 'maintenance' | 'staff_only' | 'hidden';
  onGoHome: () => void;
}> = ({ title, message, mode, onGoHome }) => (
  <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-amber-600 dark:text-amber-400">
      {mode === 'staff_only' ? <Lock className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
    </div>
    <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{message}</p>
    <div className="pt-2">
      <button
        type="button"
        onClick={onGoHome}
        className="px-5 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
      >
        Return Home
      </button>
    </div>
  </div>
);

export const PublicCustomFormWidget: React.FC<{
  form: CustomForm;
  accessToken?: string | null;
  isSignedIn: boolean;
  onRequireAuth?: () => void;
}> = ({ form, accessToken, isSignedIn, onRequireAuth }) => {
  const [values, setValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  if (!form.isActive) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-muted)]">
        This form is currently closed for new submissions.
      </div>
    );
  }

  if (form.accessMode === 'signed_in' && !isSignedIn) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-3">
        <Lock className="w-6 h-6 mx-auto text-[var(--text-muted)]" />
        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">{form.title}</h3>
        <p className="text-xs text-[var(--text-muted)]">Please sign in to your Sondhani account to submit this form.</p>
        {onRequireAuth && (
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
          >
            Sign In to Continue
          </button>
        )}
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-8 text-center space-y-3">
        <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600 dark:text-emerald-400" />
        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">Response Recorded</h3>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">{confirmation}</p>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setValues({});
          }}
          className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
        >
          Submit Another Response
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/studio/forms/${encodeURIComponent(form.id)}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ data: values }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Submission failed. Please review your answers.');
      } else {
        setConfirmation(json.confirmationMessage || form.confirmationMessage);
      }
    } catch {
      setError('Network error while submitting form.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-1.5 pb-3 border-b border-[var(--border-subtle)]">
        <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{form.title}</h3>
        {form.description && (
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">{form.description}</p>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {form.fields.map((field) => {
          if (field.type === 'section_header') {
            return (
              <div key={field.id} className="pt-3 border-t border-[var(--border-subtle)]">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">{field.label}</h4>
                {field.helpText && (
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{field.helpText}</p>
                )}
              </div>
            );
          }
          const value = values[field.id];
          return (
            <div key={field.id} className="space-y-1.5">
              {field.type !== 'checkbox' && field.type !== 'consent' && (
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
              )}

              {field.type === 'long_text' ? (
                <textarea
                  rows={4}
                  value={value ?? ''}
                  onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              ) : field.type === 'dropdown' || field.type === 'blood_group' ? (
                <select
                  value={value ?? ''}
                  onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                >
                  <option value="">Select...</option>
                  {(field.type === 'blood_group' ? BLOOD_GROUPS : field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.type === 'radio' ? (
                <div className="space-y-2 pt-1">
                  {(field.options ?? []).map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                      <input
                        type="radio"
                        name={field.id}
                        value={opt}
                        checked={value === opt}
                        onChange={() => setValues((p) => ({ ...p, [field.id]: opt }))}
                        className="accent-[var(--accent-primary)]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === 'multi_select' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {(field.options ?? []).map((opt) => {
                    const arr: string[] = Array.isArray(value) ? value : [];
                    const checked = arr.includes(opt);
                    return (
                      <label key={opt} className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...arr, opt]
                              : arr.filter((x) => x !== opt);
                            setValues((p) => ({ ...p, [field.id]: next }));
                          }}
                          className="accent-[var(--accent-primary)]"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : field.type === 'rating' ? (
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setValues((p) => ({ ...p, [field.id]: num }))}
                      className={`h-9 w-9 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                        Number(value) === num
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              ) : field.type === 'checkbox' || field.type === 'consent' ? (
                <label className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.checked }))}
                    className="mt-1 h-4 w-4 rounded accent-[var(--accent-primary)]"
                  />
                  <span>
                    {field.label}
                    {field.required && <span className="text-red-500 ml-0.5">*</span>}
                  </span>
                </label>
              ) : (
                <input
                  type={
                    field.type === 'email'
                      ? 'email'
                      : field.type === 'phone'
                        ? 'tel'
                        : field.type === 'number'
                          ? 'number'
                          : field.type === 'date'
                            ? 'date'
                            : 'text'
                  }
                  value={value ?? ''}
                  onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              )}

              {field.helpText && (
                <p className="text-xs text-[var(--text-muted)]">{field.helpText}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{form.submitLabel || 'Submit'}</span>
        </button>
      </div>
    </form>
  );
};

export const PublicDirectoryWidget: React.FC<{
  collection: CustomCollection;
  items: CollectionItem[];
}> = ({ collection, items }) => {
  const [search, setSearch] = useState('');
  const [filterKey, setFilterKey] = useState('');
  const [filterValue, setFilterValue] = useState('ALL');
  const [openId, setOpenId] = useState<string | null>(null);

  const filterableField = useMemo(
    () => collection.fields.find((f) => f.filterable && (f.type === 'tag' || f.type === 'boolean')),
    [collection.fields]
  );

  const filterOptions = useMemo(() => {
    if (!filterableField) return [];
    if (filterableField.type === 'boolean') return ['Yes', 'No'];
    const set = new Set<string>(filterableField.options ?? []);
    items.forEach((item) => {
      const val = item.data[filterableField.key];
      if (val) set.add(String(val));
    });
    return Array.from(set);
  }, [filterableField, items]);

  useEffect(() => {
    setFilterKey(filterableField?.key ?? '');
    setFilterValue('ALL');
  }, [filterableField]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => item.collectionId === collection.id)
      .filter((item) => {
        if (filterKey && filterValue !== 'ALL') {
          const val = item.data[filterKey];
          if (filterableField?.type === 'boolean') {
            return (filterValue === 'Yes' && Boolean(val)) || (filterValue === 'No' && !val);
          }
          return String(val ?? '') === filterValue;
        }
        return true;
      })
      .filter((item) => {
        if (!q) return true;
        return collection.fields.some((f) =>
          String(item.data[f.key] ?? '').toLowerCase().includes(q)
        );
      });
  }, [items, collection, search, filterKey, filterValue, filterableField]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">{collection.title}</h3>
          {collection.description && (
            <p className="text-sm text-[var(--text-muted)] max-w-2xl">{collection.description}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search directory..."
              className="pl-8 pr-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] w-52 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
            />
          </div>
          {filterOptions.length > 0 && (
            <select
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
            >
              <option value="ALL">All {filterableField?.label}</option>
              {filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          No matching entries found in this directory.
        </div>
      ) : collection.displayMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                {collection.fields.map((f) => (
                  <th key={f.id} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {f.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                  {collection.fields.map((f) => (
                    <td key={f.id} className="px-4 py-3 text-[var(--text-primary)]">
                      {f.type === 'boolean'
                        ? item.data[f.key]
                          ? 'Yes'
                          : 'No'
                        : String(item.data[f.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : collection.displayMode === 'accordion' ? (
        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {String(item.data[collection.primaryFieldKey] ?? 'Entry')}
                    </p>
                    {collection.secondaryFieldKey && item.data[collection.secondaryFieldKey] && (
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {String(item.data[collection.secondaryFieldKey])}
                      </p>
                    )}
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[var(--border-subtle)] pt-3">
                    {collection.fields.map((f) => (
                      <div key={f.id}>
                        <span className="text-[var(--text-muted)]">{f.label}: </span>
                        <span className="text-[var(--text-primary)] font-medium">
                          {f.type === 'boolean' ? (item.data[f.key] ? 'Yes' : 'No') : String(item.data[f.key] ?? '—')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col gap-3"
            >
              <div>
                <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {String(item.data[collection.primaryFieldKey] ?? 'Entry')}
                </h4>
                {collection.secondaryFieldKey && item.data[collection.secondaryFieldKey] && (
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {String(item.data[collection.secondaryFieldKey])}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs border-t border-[var(--border-subtle)] pt-3 mt-auto">
                {collection.fields
                  .filter((f) => f.key !== collection.primaryFieldKey && f.key !== collection.secondaryFieldKey)
                  .map((f) => {
                    const val = item.data[f.key];
                    if (val === undefined || val === null || val === '') return null;
                    if (f.type === 'phone') {
                      const safe = sanitizeSafeUrl(`tel:${String(val).replace(/\s+/g, '')}`);
                      return (
                        <a
                          key={f.id}
                          href={safe}
                          className="flex items-center gap-2 text-[var(--text-primary)] font-mono hover:text-[var(--accent-primary)]"
                        >
                          <Phone className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          <span>{String(val)}</span>
                        </a>
                      );
                    }
                    if (f.type === 'email') {
                      const safe = sanitizeSafeUrl(`mailto:${String(val)}`);
                      return (
                        <a
                          key={f.id}
                          href={safe}
                          className="flex items-center gap-2 text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                        >
                          <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          <span>{String(val)}</span>
                        </a>
                      );
                    }
                    if (f.type === 'url') {
                      const safe = sanitizeSafeUrl(String(val));
                      if (!safe) return null;
                      return (
                        <a
                          key={f.id}
                          href={safe}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--accent-primary)] hover:underline"
                        >
                          <span>{f.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    }
                    return (
                      <div key={f.id} className="text-[var(--text-muted)]">
                        <span className="font-medium text-[var(--text-primary)]">{f.label}:</span>{' '}
                        {f.type === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
                      </div>
                    );
                  })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const PageBlockRenderer: React.FC<{
  page: CustomPage;
  forms: CustomForm[];
  collections: CustomCollection[];
  collectionItems: CollectionItem[];
  accessToken?: string | null;
  isSignedIn: boolean;
  isEditMode?: boolean;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string) => void;
  onNavigate: (tab: string) => void;
  onRequireAuth?: () => void;
}> = ({
  page,
  forms,
  collections,
  collectionItems,
  accessToken,
  isSignedIn,
  isEditMode = false,
  selectedBlockId,
  onSelectBlock,
  onNavigate,
  onRequireAuth,
}) => {
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const renderBlockBody = (block: PageBlockItem) => {
    const d = block.data || {};
    switch (block.type) {
      case 'hero':
        return (
          <div className="max-w-3xl space-y-4">
            {d.eyebrow && (
              <p className="text-xs font-semibold text-[var(--accent-primary)]">{d.eyebrow}</p>
            )}
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {d.heading || page.title}
            </h1>
            {d.subtitle && (
              <p className="text-base text-[var(--text-muted)] leading-relaxed max-w-2xl">
                {d.subtitle}
              </p>
            )}
            {(d.primaryLabel || d.secondaryLabel) && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {d.primaryLabel && (
                  <button
                    type="button"
                    onClick={() => navigateTarget(d.primaryTarget, onNavigate)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-semibold hover:opacity-90"
                  >
                    <span>{d.primaryLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {d.secondaryLabel && (
                  <button
                    type="button"
                    onClick={() => navigateTarget(d.secondaryTarget, onNavigate)}
                    className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    {d.secondaryLabel}
                  </button>
                )}
              </div>
            )}
          </div>
        );

      case 'rich_text':
        return (
          <div className="max-w-3xl space-y-3">
            {d.heading && (
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{d.heading}</h2>
            )}
            {String(d.body || '')
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((para, idx) => (
                <p key={idx} className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  {para}
                </p>
              ))}
          </div>
        );

      case 'stats_strip':
        return (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {(Array.isArray(d.items) ? d.items : []).map((st: any, idx: number) => (
              <div key={idx} className="space-y-1">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                  {st.value}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{st.label}</p>
              </div>
            ))}
          </div>
        );

      case 'card_grid':
        return (
          <div className="space-y-5">
            {d.heading && (
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{d.heading}</h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(Array.isArray(d.cards) ? d.cards : []).map((c: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2"
                >
                  <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {c.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'media_split': {
        const imgUrl = sanitizeSafeUrl(d.imageUrl);
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className={d.imagePosition === 'left' ? 'md:order-2 space-y-4' : 'space-y-4'}>
              {d.heading && (
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{d.heading}</h2>
              )}
              {d.body && (
                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">{d.body}</p>
              )}
              {d.ctaLabel && (
                <button
                  type="button"
                  onClick={() => navigateTarget(d.ctaTarget, onNavigate)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
                >
                  <span>{d.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className={d.imagePosition === 'left' ? 'md:order-1' : ''}>
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={d.imageAlt || d.heading || 'Page image'}
                  referrerPolicy="no-referrer"
                  className="w-full h-64 sm:h-72 object-cover rounded-xl border border-[var(--border-subtle)]"
                />
              ) : (
                <div className="w-full h-64 sm:h-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-xs text-[var(--text-muted)]">
                  Add an image URL in the block inspector
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'faq_accordion':
        return (
          <div className="max-w-3xl space-y-4">
            {d.heading && (
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{d.heading}</h2>
            )}
            <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              {(Array.isArray(d.items) ? d.items : []).map((faq: any, idx: number) => {
                const key = `${block.id}-${idx}`;
                const open = openFaq === key;
                return (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : key)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[var(--text-primary)]"
                    >
                      <span>{faq.q}</span>
                      {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-sm text-[var(--text-muted)] leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="space-y-5">
            {d.heading && (
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">{d.heading}</h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(Array.isArray(d.steps) ? d.steps : []).map((step: any, idx: number) => (
                <div key={idx} className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-mono text-xs font-semibold text-[var(--accent-primary)] tabular-nums">
                    {step.num || String(idx + 1).padStart(2, '0')}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'cta_banner':
        return (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                {d.heading || 'Take Action'}
              </h2>
              {d.subtitle && <p className="text-sm opacity-85">{d.subtitle}</p>}
            </div>
            {d.buttonLabel && (
              <button
                type="button"
                onClick={() => navigateTarget(d.buttonTarget, onNavigate)}
                className="px-5 py-2.5 rounded-lg bg-white text-slate-900 text-sm font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {d.buttonLabel}
              </button>
            )}
          </div>
        );

      case 'embedded_form': {
        const form = forms.find((f) => f.id === d.formId || f.slug === d.formId);
        if (!form) {
          return (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
              Select a valid form in the block editor.
            </div>
          );
        }
        return (
          <div id={d.anchorId || form.id}>
            <PublicCustomFormWidget
              form={form}
              accessToken={accessToken}
              isSignedIn={isSignedIn}
              onRequireAuth={onRequireAuth}
            />
          </div>
        );
      }

      case 'embedded_directory': {
        const col = collections.find((c) => c.id === d.collectionId || c.slug === d.collectionId);
        if (!col) {
          return (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
              Select a valid directory in the block editor.
            </div>
          );
        }
        return <PublicDirectoryWidget collection={col} items={collectionItems} />;
      }

      case 'spacer_divider':
        return d.showLine ? <hr className="border-[var(--border-subtle)]" /> : <div className="h-6" />;

      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {page.blocks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-16 text-center text-sm text-[var(--text-muted)]">
          This custom page has no sections yet. Add blocks in the Page Builder or Inline Live Editor.
        </div>
      ) : (
        page.blocks
          .filter((b) => isEditMode || !b.hidden)
          .map((block) => {
            const padClass =
              block.spacing === 'compact'
                ? 'p-5 sm:p-6'
                : block.spacing === 'spacious'
                  ? 'p-8 sm:p-12'
                  : 'p-6 sm:p-8';
            const surfaceClass =
              block.surface === 'accent'
                ? 'rounded-2xl bg-[var(--accent-primary)] text-white'
                : block.surface === 'subtle'
                  ? 'rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  : '';
            const isSelected = isEditMode && selectedBlockId === block.id;
            return (
              <section
                key={block.id}
                onClick={isEditMode ? () => onSelectBlock?.(block.id) : undefined}
                className={`relative transition-all ${surfaceClass} ${padClass} ${
                  block.hidden && isEditMode ? 'opacity-45' : ''
                } ${
                  isEditMode
                    ? `cursor-pointer rounded-xl outline-2 ${
                        isSelected
                          ? 'outline outline-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20'
                          : 'hover:outline hover:outline-[var(--accent-primary)]/50'
                      }`
                    : ''
                }`}
              >
                {isEditMode && (
                  <span className="absolute top-2 right-2 z-10 rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-[10px] font-semibold text-white">
                    {block.label} {block.hidden ? '(Hidden)' : ''}
                  </span>
                )}
                {renderBlockBody(block)}
              </section>
            );
          })
      )}
    </div>
  );
};

export const ScheduledCampaignOverlays: React.FC<{
  campaigns: ScheduledCampaign[];
  currentTab: string;
  isSignedIn: boolean;
  onNavigate: (tab: string) => void;
}> = ({ campaigns, currentTab, isSignedIn, onNavigate }) => {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const activeList = useMemo(() => {
    const now = Date.now();
    return campaigns.filter((c) => {
      if (!c.isActive) return false;
      if (dismissedIds.has(c.id)) return false;
      if (c.startAt && Date.parse(c.startAt) > now) return false;
      if (c.endAt && Date.parse(c.endAt) < now) return false;
      if (c.audience === 'guests' && isSignedIn) return false;
      if (c.audience === 'donors' && !isSignedIn) return false;
      if (
        c.targetPages.length > 0 &&
        !c.targetPages.includes('all') &&
        !c.targetPages.includes(currentTab)
      ) {
        return false;
      }
      if (typeof window !== 'undefined') {
        const capKey = `sondhani_cmp_${c.id}`;
        if (c.frequencyCap === 'once_per_session' && window.sessionStorage.getItem(capKey)) {
          return false;
        }
        if (c.frequencyCap === 'once_per_day') {
          const ts = Number(window.localStorage.getItem(capKey) || 0);
          if (ts && now - ts < 24 * 60 * 60 * 1000) return false;
        }
      }
      return true;
    });
  }, [campaigns, currentTab, isSignedIn, dismissedIds]);

  useEffect(() => {
    const timers: number[] = [];
    for (const c of activeList) {
      if (c.placement === 'banner') {
        setRevealedIds((prev) => new Set(prev).add(c.id));
        continue;
      }
      const delayMs = Math.max(0, c.dwellSeconds) * 1000;
      const t = window.setTimeout(() => {
        setRevealedIds((prev) => new Set(prev).add(c.id));
      }, delayMs);
      timers.push(t);
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [activeList]);

  const dismiss = (c: ScheduledCampaign) => {
    setDismissedIds((prev) => new Set(prev).add(c.id));
    if (typeof window !== 'undefined') {
      const capKey = `sondhani_cmp_${c.id}`;
      if (c.frequencyCap === 'once_per_session') window.sessionStorage.setItem(capKey, '1');
      if (c.frequencyCap === 'once_per_day') window.localStorage.setItem(capKey, String(Date.now()));
    }
  };

  const handleCta = (c: ScheduledCampaign) => {
    if (!c.ctaTargetValue) return;
    const target =
      c.ctaTargetType === 'custom_page'
        ? `page:${c.ctaTargetValue}`
        : c.ctaTargetType === 'internal_tab'
          ? `tab:${c.ctaTargetValue}`
          : c.ctaTargetValue;
    navigateTarget(target, onNavigate);
    dismiss(c);
  };

  const banner = activeList.find((c) => c.placement === 'banner' && revealedIds.has(c.id));
  const slideIn = activeList.find((c) => c.placement === 'slide_in' && revealedIds.has(c.id));
  const modal = activeList.find((c) => c.placement === 'modal' && revealedIds.has(c.id));

  return (
    <>
      {banner && (
        <div
          className={`w-full px-4 py-2 text-xs font-medium flex items-center justify-center gap-3 ${
            banner.tone === 'urgent'
              ? 'bg-red-600 text-white'
              : banner.tone === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
          }`}
        >
          <span className="truncate">
            <strong>{banner.title}</strong> — {banner.message}
          </span>
          {banner.ctaLabel && (
            <button
              type="button"
              onClick={() => handleCta(banner)}
              className="underline font-semibold whitespace-nowrap shrink-0"
            >
              {banner.ctaLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => dismiss(banner)}
            aria-label="Dismiss announcement"
            className="opacity-80 hover:opacity-100 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {slideIn && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 z-[90] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">{slideIn.title}</p>
            <button
              type="button"
              onClick={() => dismiss(slideIn)}
              aria-label="Dismiss popup"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{slideIn.message}</p>
          {slideIn.ctaLabel && (
            <button
              type="button"
              onClick={() => handleCta(slideIn)}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
            >
              {slideIn.ctaLabel}
            </button>
          )}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{modal.title}</h3>
              <button
                type="button"
                onClick={() => dismiss(modal)}
                aria-label="Close campaign modal"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{modal.message}</p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => dismiss(modal)}
                className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]"
              >
                Close
              </button>
              {modal.ctaLabel && (
                <button
                  type="button"
                  onClick={() => handleCta(modal)}
                  className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
                >
                  {modal.ctaLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
