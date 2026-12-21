import React, { useState } from 'react';
import {
  ArchiveRestore,
  Bell,
  Database,
  Download,
  Eye,
  FileText,
  FormInput,
  History,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Loader2,
  Megaphone,
  Menu,
  Save,
  ShieldCheck,
  ToggleLeft,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { Donor } from '../../types';
import type {
  AdminPermissionProfile,
  CrudTableName,
  PermissionActions,
  PermissionModuleKey,
  StudioContentBundle,
  StudioFullState,
  SubmissionStatus,
  UserPermissionAssignment,
} from '../../types/studio';
import {
  FeatureFlagsPanel,
  MediaLibraryPanel,
  NavigationBuilderPanel,
  PagesBlockBuilderPanel,
} from './StudioBuilders';
import {
  AutomationsPanel,
  CampaignsManagerPanel,
  CustomDirectoriesPanel,
  FormsAndInboxPanel,
} from './StudioFeaturesBuilders';
import {
  AuditDiffViewerPanel,
  BackupsPanel,
  RecycleBinPanel,
  SubAdminPermissionsPanel,
  VersionsRollbackPanel,
} from './StudioGovernancePanels';
import { StudioCreateRecordModal } from './StudioCreateRecordModal';
import { TwoStepConfirmModal } from './TwoStepConfirmModal';
import { HomepageLayoutPanel } from './HomepageLayoutPanel';
import { DraftPreviewModal } from './DraftPreviewModal';

export type StudioHubTab =
  | 'homepage'
  | 'pages'
  | 'navigation'
  | 'feature_flags'
  | 'media'
  | 'forms'
  | 'directories'
  | 'campaigns'
  | 'automations'
  | 'versions'
  | 'recycle_bin'
  | 'audit_diffs'
  | 'permissions'
  | 'backups';

export interface SuperAdminStudioHubProps {
  studio: StudioFullState;
  donors: Donor[];
  isSuperAdmin: boolean;
  myPermissions?: Partial<Record<PermissionModuleKey, PermissionActions>>;
  accessToken?: string | null;
  onUpdateDraft: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: (note?: string) => Promise<void>;
  onOpenInlineEditor: (slug?: string) => void;
  onStudioReplaced: (next: StudioFullState) => void;
  onNotify?: (msg: string) => void;
}

export const SuperAdminStudioHub: React.FC<SuperAdminStudioHubProps> = ({
  studio,
  donors,
  isSuperAdmin,
  myPermissions,
  accessToken,
  onUpdateDraft,
  onSaveDraft,
  onPublish,
  onOpenInlineEditor,
  onStudioReplaced,
  onNotify,
}) => {
  const can = (mod: PermissionModuleKey, act: keyof PermissionActions = 'view') =>
    isSuperAdmin || Boolean(myPermissions?.[mod]?.[act]);

  const navGroups: Array<{
    label: string;
    items: Array<{ id: StudioHubTab; label: string; icon: React.ReactNode; visible: boolean }>;
  }> = [
    {
      label: 'Build',
      items: [
        { id: 'homepage', label: 'Homepage Layout', icon: <LayoutTemplate className="w-3.5 h-3.5" />, visible: can('pages') },
        { id: 'pages', label: 'Pages & Blocks', icon: <Layers className="w-3.5 h-3.5" />, visible: can('pages') },
        { id: 'navigation', label: 'Menus & Footer', icon: <Menu className="w-3.5 h-3.5" />, visible: can('navigation') },
        { id: 'feature_flags', label: 'Feature Toggles', icon: <ToggleLeft className="w-3.5 h-3.5" />, visible: can('feature_flags') },
        { id: 'media', label: 'Media Library', icon: <ImageIcon className="w-3.5 h-3.5" />, visible: can('media') },
      ],
    },
    {
      label: 'Features',
      items: [
        { id: 'forms', label: 'Forms & Inbox', icon: <FormInput className="w-3.5 h-3.5" />, visible: can('forms') },
        { id: 'directories', label: 'Directories', icon: <Database className="w-3.5 h-3.5" />, visible: can('directories') },
        { id: 'campaigns', label: 'Campaigns', icon: <Megaphone className="w-3.5 h-3.5" />, visible: can('campaigns') },
        { id: 'automations', label: 'Alerts & Templates', icon: <Bell className="w-3.5 h-3.5" />, visible: can('automations') },
      ],
    },
    {
      label: 'Govern',
      items: [
        { id: 'versions', label: 'Versions & Rollback', icon: <History className="w-3.5 h-3.5" />, visible: can('versions') },
        { id: 'recycle_bin', label: `Recycle Bin (${studio.recycleBin.length})`, icon: <Trash2 className="w-3.5 h-3.5" />, visible: can('recycle_bin') },
        { id: 'audit_diffs', label: 'Audit Diffs', icon: <FileText className="w-3.5 h-3.5" />, visible: can('audit_logs') },
        { id: 'permissions', label: 'Sub-Admin Roles', icon: <ShieldCheck className="w-3.5 h-3.5" />, visible: isSuperAdmin },
        { id: 'backups', label: 'Site Backups', icon: <Download className="w-3.5 h-3.5" />, visible: can('backups') },
      ],
    },
  ];

  const firstVisible =
    navGroups.flatMap((g) => g.items).find((i) => i.visible)?.id || 'pages';
  const [activeTab, setActiveTab] = useState<StudioHubTab>(firstVisible);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishNote, setPublishNote] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<string>('home');

  const authHeaders = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };

  const handleSave = async () => {
    setSaving(true);
    await onSaveDraft();
    setSaving(false);
  };

  const handlePublishConfirm = async () => {
    setPublishing(true);
    await onPublish(publishNote.trim() || undefined);
    setPublishing(false);
    setPublishNote('');
    setShowPublishModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Studio Action Bar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-display text-base font-bold text-[var(--text-primary)]">
              Zero-Code Site Studio
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span className="font-mono text-[var(--text-muted)] tabular-nums">
              Live v{studio.publishedVersionNumber}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
            <span
              className={
                studio.hasUnpublishedChanges
                  ? 'font-medium text-amber-600 dark:text-amber-400'
                  : 'font-medium text-emerald-600 dark:text-emerald-400'
              }
            >
              {studio.hasUnpublishedChanges ? 'Unpublished draft changes' : 'All changes live'}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Build pages, edit live, add forms/directories, toggle modules, schedule banners, and restore backups without writing code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {can('pages', 'edit') && (
            <button
              type="button"
              onClick={() => onOpenInlineEditor(studio.draft.customPages[0]?.slug)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Edit Custom Pages</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPreviewTarget('home');
              setShowPreviewModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Before Publish</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPublishModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* Grouped Navigation Pills */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 overflow-x-auto pb-1">
        {navGroups.map((group) => {
          const visible = group.items.filter((i) => i.visible);
          if (visible.length === 0) return null;
          return (
            <div key={group.label} className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1">
                {group.label}
              </span>
              <div className="inline-flex items-center gap-0.5 p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {visible.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      activeTab === item.id
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Studio Panel */}
      <div>
        {activeTab === 'homepage' && (
          <HomepageLayoutPanel
            draft={studio.draft}
            canEdit={can('pages', 'edit')}
            onUpdateDraft={onUpdateDraft}
            onOpenPreview={(target) => {
              setPreviewTarget(target || 'home');
              setShowPreviewModal(true);
            }}
          />
        )}

        {activeTab === 'pages' && (
          <PagesBlockBuilderPanel
            draft={studio.draft}
            onUpdateDraft={onUpdateDraft}
            onOpenInlineEditor={(slug) => onOpenInlineEditor(slug)}
            canEdit={can('pages', 'edit')}
            canDelete={can('pages', 'delete')}
          />
        )}

        {activeTab === 'navigation' && (
          <NavigationBuilderPanel
            navigation={studio.draft.navigation}
            customPages={studio.draft.customPages}
            onChange={(navigation) => onUpdateDraft((prev) => ({ ...prev, navigation }))}
          />
        )}

        {activeTab === 'feature_flags' && (
          <FeatureFlagsPanel
            flags={studio.draft.featureFlags}
            onChange={(featureFlags) => onUpdateDraft((prev) => ({ ...prev, featureFlags }))}
          />
        )}

        {activeTab === 'media' && (
          <MediaLibraryPanel
            assets={studio.mediaAssets}
            accessToken={accessToken}
            onAddAsset={async (asset) => {
              const res = await fetch('/api/studio/media', {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify(asset),
              });
              const data = await res.json();
              if (res.ok && data.studio) {
                onStudioReplaced(data.studio);
                onNotify?.('Asset added to Media Library.');
              }
            }}
            onDeleteAsset={async (id) => {
              const res = await fetch(`/api/studio/media/${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: authHeaders,
              });
              const data = await res.json();
              if (res.ok && data.studio) {
                onStudioReplaced(data.studio);
                onNotify?.('Asset removed.');
              }
            }}
          />
        )}

        {activeTab === 'forms' && (
          <FormsAndInboxPanel
            draft={studio.draft}
            submissions={studio.submissions}
            onUpdateDraft={onUpdateDraft}
            onUpdateSubmission={async (id, status: SubmissionStatus, internalNotes) => {
              const res = await fetch(`/api/studio/submissions/${encodeURIComponent(id)}`, {
                method: 'PATCH',
                headers: authHeaders,
                body: JSON.stringify({ status, internalNotes }),
              });
              const data = await res.json();
              if (res.ok && data.studio) onStudioReplaced(data.studio);
            }}
            onDeleteSubmission={async (id) => {
              const res = await fetch(`/api/studio/submissions/${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: authHeaders,
              });
              const data = await res.json();
              if (res.ok && data.studio) {
                onStudioReplaced(data.studio);
                onNotify?.('Submission moved to Recycle Bin.');
              }
            }}
          />
        )}

        {activeTab === 'directories' && (
          <CustomDirectoriesPanel
            draft={studio.draft}
            collectionItems={studio.collectionItems}
            onUpdateDraft={onUpdateDraft}
            onAddItem={async (collectionId, data) => {
              const res = await fetch(`/api/studio/collections/${encodeURIComponent(collectionId)}/items`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({ data }),
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Directory entry added.');
              }
            }}
            onDeleteItem={async (collectionId, itemId) => {
              const res = await fetch(
                `/api/studio/collections/${encodeURIComponent(collectionId)}/items/${encodeURIComponent(itemId)}`,
                { method: 'DELETE', headers: authHeaders }
              );
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Entry moved to Recycle Bin.');
              }
            }}
            onImportRows={async (collectionId, rows) => {
              const res = await fetch(`/api/studio/collections/${encodeURIComponent(collectionId)}/import`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({ rows }),
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.(`Imported ${json.importedCount} entries from CSV.`);
              }
            }}
          />
        )}

        {activeTab === 'campaigns' && (
          <CampaignsManagerPanel
            campaigns={studio.draft.scheduledCampaigns}
            onChange={(scheduledCampaigns) =>
              onUpdateDraft((prev) => ({ ...prev, scheduledCampaigns }))
            }
          />
        )}

        {activeTab === 'automations' && (
          <AutomationsPanel
            draft={studio.draft}
            onUpdateDraft={onUpdateDraft}
            onTestRule={async (ruleId) => {
              const res = await fetch('/api/studio/automations/test', {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({ ruleId }),
              });
              const json = await res.json();
              onNotify?.(res.ok ? json.message || 'Test alert sent.' : json.error || 'Test failed.');
            }}
          />
        )}

        {activeTab === 'versions' && (
          <VersionsRollbackPanel
            versions={studio.versions}
            currentVersion={studio.publishedVersionNumber}
            onRollback={async (versionId) => {
              const res = await fetch(`/api/studio/versions/${encodeURIComponent(versionId)}/rollback`, {
                method: 'POST',
                headers: authHeaders,
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Live site rolled back safely.');
              }
            }}
          />
        )}

        {activeTab === 'recycle_bin' && (
          <RecycleBinPanel
            entries={studio.recycleBin}
            onRestore={async (binId) => {
              const res = await fetch(`/api/studio/recycle-bin/${encodeURIComponent(binId)}/restore`, {
                method: 'POST',
                headers: authHeaders,
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Item restored successfully.');
              }
            }}
            onPermanentDelete={async (binId) => {
              const res = await fetch(`/api/studio/recycle-bin/${encodeURIComponent(binId)}`, {
                method: 'DELETE',
                headers: authHeaders,
                body: JSON.stringify({ confirmPermanent: true }),
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Item permanently deleted.');
              }
            }}
          />
        )}

        {activeTab === 'audit_diffs' && <AuditDiffViewerPanel diffs={studio.auditDiffs} />}

        {activeTab === 'permissions' && isSuperAdmin && (
          <SubAdminPermissionsPanel
            profiles={studio.permissionProfiles}
            assignments={studio.userPermissionAssignments}
            donors={donors}
            onSave={async (permissionProfiles: AdminPermissionProfile[], userPermissionAssignments: UserPermissionAssignment[]) => {
              const res = await fetch('/api/studio/permissions', {
                method: 'PUT',
                headers: authHeaders,
                body: JSON.stringify({ permissionProfiles, userPermissionAssignments }),
              });
              const json = await res.json();
              if (res.ok && json.studio) {
                onStudioReplaced(json.studio);
                onNotify?.('Sub-admin permissions saved.');
              }
            }}
          />
        )}

        {activeTab === 'backups' && (
          <BackupsPanel
            accessToken={accessToken}
            onBackupRestored={(next) => {
              onStudioReplaced(next);
              onNotify?.('Full-site backup restored.');
            }}
          />
        )}
      </div>

      {/* Publish Confirmation Modal with optional Version Note */}
      <TwoStepConfirmModal
        isOpen={showPublishModal}
        title="Publish Draft Changes to Live Site?"
        description="Visitors will immediately see your updated pages, navigation menus, feature toggles, forms, directories, campaigns, and automation rules."
        impactItems={[
          `Creates immutable version snapshot v${studio.publishedVersionNumber + 1}`,
          'You can roll back to any previous version anytime.',
        ]}
        confirmLabel="Publish Now"
        tone="primary"
        isBusy={publishing}
        onCancel={() => setShowPublishModal(false)}
        onConfirm={handlePublishConfirm}
      />

      {showPublishModal && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[125] w-[calc(100vw-2rem)] max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xl flex items-center gap-2">
          <ArchiveRestore className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            value={publishNote}
            onChange={(e) => setPublishNote(e.target.value)}
            placeholder="Optional version note (e.g. Updated homepage layout)"
            className="flex-1 bg-transparent text-xs focus:outline-none text-[var(--text-primary)]"
          />
          <button
            type="button"
            onClick={() => {
              setShowPublishModal(false);
              setPreviewTarget('home');
              setShowPreviewModal(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      )}

      <DraftPreviewModal
        isOpen={showPreviewModal}
        draft={studio.draft}
        collectionItems={studio.collectionItems}
        initialTarget={previewTarget}
        hasUnpublishedChanges={studio.hasUnpublishedChanges}
        publishedVersionNumber={studio.publishedVersionNumber}
        onSaveDraft={onSaveDraft}
        onPublish={onPublish}
        onClose={() => setShowPreviewModal(false)}
      />
    </div>
  );
};

export { StudioCreateRecordModal, type CrudTableName };
