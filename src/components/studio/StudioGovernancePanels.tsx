import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  History,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Donor } from '../../types';
import type {
  AdminPermissionProfile,
  PermissionActions,
  PermissionModuleKey,
  RecycleBinEntry,
  StudioAuditDiff,
  StudioVersionSnapshot,
  UserPermissionAssignment,
} from '../../types/studio';
import { createEmptyPermissionMatrix, PERMISSION_MODULES } from '../../data/defaultStudioState';
import { escapeCsvValue } from '../../utils/studioSecurity';
import { TwoStepConfirmModal } from './TwoStepConfirmModal';

export const VersionsRollbackPanel: React.FC<{
  versions: StudioVersionSnapshot[];
  currentVersion: number;
  onRollback: (versionId: string) => Promise<void>;
}> = ({ versions, currentVersion, onRollback }) => {
  const [confirmTarget, setConfirmTarget] = useState<StudioVersionSnapshot | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <h3 className="text-sm font-semibold">Published Version History</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Every publish creates a snapshot. Rolling back creates a fresh version so even rollbacks are reversible.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {versions.map((ver) => {
            const isCurrent = ver.versionNumber === currentVersion;
            return (
              <div key={ver.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      v{ver.versionNumber}
                    </span>
                    <span className="font-medium text-[var(--text-primary)] truncate">{ver.note}</span>
                    {isCurrent && (
                      <>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">Live</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {ver.summary} · {ver.authorEmail} ·{' '}
                    <span className="font-mono tabular-nums">{new Date(ver.createdAt).toLocaleString()}</span>
                  </p>
                </div>

                {!isCurrent && (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(ver)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Roll back</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <TwoStepConfirmModal
        isOpen={Boolean(confirmTarget)}
        title={`Roll back live site to v${confirmTarget?.versionNumber}?`}
        description="Your live pages, menus, feature toggles, forms, directories, and campaigns will be restored to this snapshot."
        impactItems={[
          `Restores snapshot: ${confirmTarget?.note || ''}`,
          'Saves a new version entry so you can undo this rollback later.',
        ]}
        confirmLabel="Roll Back Now"
        tone="warning"
        isBusy={busy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setBusy(true);
          await onRollback(confirmTarget.id);
          setBusy(false);
          setConfirmTarget(null);
        }}
      />
    </div>
  );
};

export const RecycleBinPanel: React.FC<{
  entries: RecycleBinEntry[];
  onRestore: (binId: string) => Promise<void>;
  onPermanentDelete: (binId: string) => Promise<void>;
}> = ({ entries, onRestore, onPermanentDelete }) => {
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<RecycleBinEntry | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.label.toLowerCase().includes(q) ||
        e.entityTable.toLowerCase().includes(q) ||
        e.deletedBy.toLowerCase().includes(q)
    );
  }, [entries, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Recycle Bin ({entries.length})</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Soft-deleted records stay recoverable here for 30 days before permanent removal.
          </p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search deleted items..."
          className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs w-56"
        />
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[var(--text-muted)]">
            Recycle Bin is clean. Deleted records will appear here for safe recovery.
          </div>
        ) : (
          filtered.map((entry) => (
            <div key={entry.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{entry.label}</p>
                <p className="text-[11px] text-[var(--text-muted)] font-mono">
                  {entry.entityTable} · Deleted by {entry.deletedBy} · {new Date(entry.deletedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void onRestore(entry.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(entry)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Forever</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <TwoStepConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Permanently delete this item?"
        description={`"${deleteTarget?.label}" will be erased permanently and cannot be restored.`}
        requiredText="DELETE"
        confirmLabel="Erase Forever"
        tone="danger"
        isBusy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          await onPermanentDelete(deleteTarget.id);
          setBusy(false);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

export const AuditDiffViewerPanel: React.FC<{
  diffs: StudioAuditDiff[];
}> = ({ diffs }) => {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return diffs;
    return diffs.filter(
      (d) =>
        d.action.toLowerCase().includes(q) ||
        d.actorEmail.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.targetTable.toLowerCase().includes(q)
    );
  }, [diffs, search]);

  const exportCsv = () => {
    const headers = ['Time', 'Actor', 'Role', 'Action', 'Table', 'Summary'];
    const rows = filtered.map((d) =>
      [d.createdAt, d.actorEmail, d.actorRole, d.action, d.targetTable, d.summary]
        .map(escapeCsvValue)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studio-audit-log-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by actor, action, table..."
          className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs w-64"
        />
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-[var(--text-muted)]">
            No Studio change logs yet.
          </div>
        ) : (
          filtered.map((d) => (
            <div key={d.id} className="px-5 py-3 space-y-2">
              <button
                type="button"
                onClick={() => setOpenId(openId === d.id ? null : d.id)}
                className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-left"
              >
                <div className="text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{d.summary}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">·</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">{d.action}</span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                  {d.actorEmail} · {new Date(d.createdAt).toLocaleString()}
                </div>
              </button>
              {openId === d.id && (d.beforeJson || d.afterJson) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] font-mono">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 overflow-x-auto">
                    <p className="text-[var(--text-muted)] mb-1">Before</p>
                    <pre>{JSON.stringify(d.beforeJson ?? {}, null, 2)}</pre>
                  </div>
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 overflow-x-auto">
                    <p className="text-[var(--text-muted)] mb-1">After</p>
                    <pre>{JSON.stringify(d.afterJson ?? {}, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const BackupsPanel: React.FC<{
  accessToken?: string | null;
  onBackupRestored: (studio: any) => void;
}> = ({ accessToken, onBackupRestored }) => {
  const [parsedBackup, setParsedBackup] = useState<any>(null);
  const [validation, setValidation] = useState<{ valid: boolean; summary?: any; exportedAt?: string; error?: string } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleExport = async () => {
    const res = await fetch('/api/studio/backup/export', {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sondhani-studio-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    try {
      const json = JSON.parse(await file.text());
      setParsedBackup(json);
      const res = await fetch('/api/studio/backup/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ backup: json }),
      });
      const data = await res.json();
      setValidation(data);
    } catch {
      setValidation({ valid: false, error: 'Could not parse JSON backup file.' });
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">Full-Site JSON Backup</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Download a portable snapshot of all pages, menus, feature flags, forms, directories, campaigns, and permissions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleExport()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Backup</span>
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-semibold">Validate &amp; Restore Backup</h4>
            <p className="text-xs text-[var(--text-muted)]">
              Every uploaded file runs a dry-run validation check before anything changes.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium cursor-pointer hover:border-[var(--accent-primary)]">
            <Upload className="w-3.5 h-3.5" />
            <span>Select JSON File</span>
            <input type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />
          </label>
        </div>

        {notice && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
            {notice}
          </div>
        )}

        {validation && !validation.valid && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {validation.error}
          </div>
        )}

        {validation?.valid && validation.summary && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Backup Passed Dry-Run Validation ({validation.exportedAt})</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
              {validation.summary.pages} pages · {validation.summary.forms} forms · {validation.summary.directories} directories ({validation.summary.directoryItems} entries) · {validation.summary.campaigns} campaigns · {validation.summary.featureFlags} module flags
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
            >
              Restore This Backup
            </button>
          </div>
        )}
      </div>

      <TwoStepConfirmModal
        isOpen={confirmOpen}
        title="Restore Full-Site Backup?"
        description="This will replace your current draft and published Studio configuration with the validated backup file."
        requiredText="RESTORE"
        confirmLabel="Apply Backup Restore"
        tone="warning"
        isBusy={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch('/api/studio/backup/import', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify({ backup: parsedBackup, confirmRestore: true }),
          });
          const data = await res.json();
          setBusy(false);
          setConfirmOpen(false);
          if (res.ok && data.studio) {
            onBackupRestored(data.studio);
            setNotice('Backup restored successfully and saved as a new version snapshot.');
            setValidation(null);
            setParsedBackup(null);
          }
        }}
      />
    </div>
  );
};

export const SubAdminPermissionsPanel: React.FC<{
  profiles: AdminPermissionProfile[];
  assignments: UserPermissionAssignment[];
  donors: Donor[];
  onSave: (profiles: AdminPermissionProfile[], assignments: UserPermissionAssignment[]) => Promise<void>;
}> = ({ profiles: initialProfiles, assignments: initialAssignments, donors, onSave }) => {
  const [profiles, setProfiles] = useState<AdminPermissionProfile[]>(initialProfiles);
  const [assignments, setAssignments] = useState<UserPermissionAssignment[]>(initialAssignments);
  const [selectedProfileId, setSelectedProfileId] = useState<string>(initialProfiles[0]?.id || '');
  const [saving, setSaving] = useState(false);

  const activeProfile =
    profiles.find((p) => p.id === selectedProfileId) || profiles[0] || null;
  const staffDonors = donors.filter((d) => d.role === 'admin' || d.role === 'secretary' || d.role === 'president');

  const togglePerm = (moduleKey: PermissionModuleKey, action: keyof PermissionActions) => {
    if (!activeProfile) return;
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfile.id
          ? {
              ...p,
              matrix: {
                ...p.matrix,
                [moduleKey]: {
                  ...p.matrix[moduleKey],
                  [action]: !p.matrix[moduleKey]?.[action],
                },
              },
            }
          : p
      )
    );
  };

  const addProfile = () => {
    const id = `profile-${Date.now()}`;
    setProfiles((prev) => [
      ...prev,
      {
        id,
        name: `Custom Role ${prev.length + 1}`,
        description: 'Tailored Studio section permissions.',
        matrix: createEmptyPermissionMatrix({ view: false }),
        updatedAt: new Date().toISOString(),
      },
    ]);
    setSelectedProfileId(id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Sub-Admin Permission Matrix</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Delegate exact Studio sections (View, Create, Edit, Delete, Publish) to staff. Super Admin always keeps full access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addProfile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Profile</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await onSave(profiles, assignments);
              setSaving(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {profiles.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedProfileId(p.id)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
              activeProfile?.id === p.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {activeProfile && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={activeProfile.name}
              onChange={(e) =>
                setProfiles((prev) =>
                  prev.map((p) => (p.id === activeProfile.id ? { ...p, name: e.target.value } : p))
                )
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold"
            />
            <input
              value={activeProfile.description}
              onChange={(e) =>
                setProfiles((prev) =>
                  prev.map((p) => (p.id === activeProfile.id ? { ...p, description: e.target.value } : p))
                )
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="px-4 py-2.5 font-semibold">Module</th>
                  {(['view', 'create', 'edit', 'delete', 'publish'] as Array<keyof PermissionActions>).map((act) => (
                    <th key={act} className="px-3 py-2.5 font-semibold text-center capitalize">
                      {act}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {PERMISSION_MODULES.map((mod) => (
                  <tr key={mod.key} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{mod.label}</td>
                    {(['view', 'create', 'edit', 'delete', 'publish'] as Array<keyof PermissionActions>).map((act) => (
                      <td key={act} className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(activeProfile.matrix?.[mod.key]?.[act])}
                          onChange={() => togglePerm(mod.key, act)}
                          className="h-4 w-4 accent-[var(--accent-primary)] cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <h4 className="text-xs font-semibold">Assign Profiles to Staff Accounts</h4>
        {staffDonors.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No secondary admin, secretary, or president accounts found.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {staffDonors.map((d) => {
              const currentAssign = assignments.find((a) => a.donorId === d.id)?.profileId || '';
              return (
                <div key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{d.fullName}</p>
                    <p className="text-[11px] text-[var(--text-muted)] font-mono">
                      {d.email} · {d.role}
                    </p>
                  </div>
                  <select
                    value={currentAssign}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAssignments((prev) => {
                        const rest = prev.filter((a) => a.donorId !== d.id);
                        if (!val) return rest;
                        return [...rest, { donorId: d.id, profileId: val, assignedAt: new Date().toISOString() }];
                      });
                    }}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="">No Studio Access</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
