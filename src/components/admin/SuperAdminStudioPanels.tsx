import React, { useEffect, useState } from 'react';
import {
  Database,
  UserCog,
  Palette,
  Send,
  Activity,
  Trash2,
  Pencil,
  Check,
  X,
  RotateCcw,
  Download,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  AccountStatus,
  AdminAuditLog,
  BloodRequest,
  Certificate,
  CommunityPost,
  DonationCamp,
  DonationRecord,
  Donor,
  InternalNotification,
  Notice,
  SiteContent,
  SiteSettings,
  UserActivityLog,
  UserRole,
} from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { SuperAdminCmsStudio } from './SuperAdminCmsStudio';
import { StudioCreateRecordModal } from '../studio/StudioCreateRecordModal';
import { escapeCsvValue } from '../../utils/studioSecurity';
import { Plus } from 'lucide-react';

export type SuperAdminSection =
  | 'website_cms'
  | 'data_explorer'
  | 'roles_access'
  | 'appearance'
  | 'notifications'
  | 'tracking';

type CrudTableName =
  | 'donors'
  | 'blood_requests'
  | 'donation_records'
  | 'certificates'
  | 'community_posts'
  | 'donation_camps'
  | 'notices'
  | 'notifications';

interface SuperAdminStudioPanelsProps {
  section: SuperAdminSection;
  currentDonorId: string;
  donors: Donor[];
  requests: BloodRequest[];
  donations: DonationRecord[];
  certificates: Certificate[];
  posts: CommunityPost[];
  camps: DonationCamp[];
  notices: Notice[];
  notifications: InternalNotification[];
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  accessToken?: string | null;
  userActivityLogs: UserActivityLog[];
  adminAuditLogs: AdminAuditLog[];
  onPreviewSettings: (settings: SiteSettings) => void;
  onSaveSiteSettings: (settings: SiteSettings) => Promise<void>;
  onResetSiteSettings: () => Promise<void>;
  onPreviewSiteContent: (content: SiteContent) => void;
  onSaveSiteContent: (content: SiteContent) => Promise<boolean>;
  onResetSiteContent: () => Promise<void>;
  onChangeUserRole: (donorId: string, role: UserRole) => Promise<void>;
  onChangeUserStatus: (donorId: string, accountStatus: AccountStatus) => Promise<void>;
  onBroadcastNotification: (payload: {
    title: string;
    message: string;
    type: 'system' | 'notice' | 'emergency';
    userId: string;
  }) => Promise<void>;
  onEditRecord: (table: CrudTableName, id: string, updates: Record<string, unknown>) => Promise<void>;
  onDeleteRecord: (table: CrudTableName, id: string) => Promise<void>;
  onCreateRecord?: (table: CrudTableName, payload: Record<string, unknown>) => Promise<boolean>;
}

const DISPLAY_FONTS = [
  'Fraunces',
  'Playfair Display',
  'Lora',
  'Plus Jakarta Sans',
  'Outfit',
  'Manrope',
  'Bricolage Grotesque',
];

const BODY_FONTS = ['DM Sans', 'Public Sans', 'Plus Jakarta Sans', 'Manrope', 'Outfit', 'Lora'];

const MONO_FONTS = ['JetBrains Mono', 'IBM Plex Mono', 'Space Mono'];

const THEME_PRESETS: Array<{ name: string; values: Partial<SiteSettings> }> = [
  {
    name: 'Editorial Ivory (Default)',
    values: {
      themeMode: 'light',
      bgCanvas: '#F7F5F1',
      bgSurface: '#FFFFFF',
      textPrimary: '#202A29',
      textMuted: '#525E5C',
      accentPrimary: '#761D32',
      accentSecondary: '#B92F45',
      borderSubtle: '#E2DDD5',
      displayFont: 'Fraunces',
      bodyFont: 'DM Sans',
      monoFont: 'JetBrains Mono',
    },
  },
  {
    name: 'Obsidian Clinical (Dark)',
    values: {
      themeMode: 'dark',
      bgCanvas: '#0B0E11',
      bgSurface: '#12171E',
      textPrimary: '#F4F2ED',
      textMuted: '#9BA6A3',
      accentPrimary: '#9E2843',
      accentSecondary: '#D9465D',
      borderSubtle: '#232B33',
      displayFont: 'Fraunces',
      bodyFont: 'DM Sans',
      monoFont: 'JetBrains Mono',
    },
  },
  {
    name: 'Clinical Light',
    values: {
      themeMode: 'light',
      bgCanvas: '#F8FAFC',
      bgSurface: '#FFFFFF',
      textPrimary: '#0F172A',
      textMuted: '#475569',
      accentPrimary: '#B92F45',
      accentSecondary: '#761D32',
      borderSubtle: '#CBD5E1',
    },
  },
  {
    name: 'Emerald Night',
    values: {
      themeMode: 'dark',
      bgCanvas: '#06110E',
      bgSurface: '#0B1D17',
      textPrimary: '#ECFDF5',
      textMuted: '#86EFAC',
      accentPrimary: '#059669',
      accentSecondary: '#10B981',
      borderSubtle: '#134E4A',
    },
  },
];

export const SuperAdminStudioPanels: React.FC<SuperAdminStudioPanelsProps> = ({
  section,
  currentDonorId,
  donors,
  requests,
  donations,
  certificates,
  posts,
  camps,
  notices,
  notifications,
  siteSettings,
  siteContent,
  accessToken,
  userActivityLogs,
  adminAuditLogs,
  onPreviewSettings,
  onSaveSiteSettings,
  onResetSiteSettings,
  onPreviewSiteContent,
  onSaveSiteContent,
  onResetSiteContent,
  onChangeUserRole,
  onChangeUserStatus,
  onBroadcastNotification,
  onEditRecord,
  onDeleteRecord,
  onCreateRecord,
}) => {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  // Data Explorer state
  const [selectedTable, setSelectedTable] = useState<CrudTableName>('donors');
  const [tableSearch, setTableSearch] = useState('');
  const [tablePage, setTablePage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<{ id: string; fields: Record<string, any> } | null>(null);

  // Roles & Access state
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);

  // Appearance Studio state
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings || DEFAULT_SITE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);

  // Broadcaster state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState<'system' | 'notice' | 'emergency'>('system');
  const [notifTargetUser, setNotifTargetUser] = useState('all');
  const [sendingNotif, setSendingNotif] = useState(false);

  // Tracking & Audit state
  const [trackingTab, setTrackingTab] = useState<'activity' | 'audit'>('activity');
  const [logSearch, setLogSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [logPage, setLogPage] = useState(1);

  const PAGE_SIZE = 25;

  useEffect(() => {
    setDraftSettings(siteSettings || DEFAULT_SITE_SETTINGS);
  }, [siteSettings]);

  useEffect(() => {
    if (!editingRow) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingRow(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingRow]);

  const updateDraft = (patch: Partial<SiteSettings>) => {
    setDraftSettings((prev) => {
      const next = { ...prev, ...patch };
      onPreviewSettings(next);
      return next;
    });
  };

  // =====================================
  // 0. FULL-WEBSITE CONTENT MANAGER (CMS)
  // =====================================
  if (section === 'website_cms') {
    return (
      <SuperAdminCmsStudio
        siteContent={siteContent}
        siteSettings={siteSettings}
        accessToken={accessToken}
        onPreviewContent={onPreviewSiteContent}
        onSaveSiteContent={onSaveSiteContent}
        onResetSiteContent={onResetSiteContent}
        onSaveSiteSettings={onSaveSiteSettings}
        onPreviewSettings={onPreviewSettings}
      />
    );
  }

  // =====================================
  // 1. FULL DATA EXPLORER (CRUD)
  // =====================================
  if (section === 'data_explorer') {
    const tableMap: Record<CrudTableName, any[]> = {
      donors,
      blood_requests: requests,
      donation_records: donations,
      certificates,
      community_posts: posts,
      donation_camps: camps,
      notices,
      notifications,
    };

    const rows = (tableMap[selectedTable] || []).filter((item) =>
      JSON.stringify(item).toLowerCase().includes(tableSearch.trim().toLowerCase())
    );

    const openEditModal = (row: any) => {
      if (selectedTable === 'donors') {
        setEditingRow({
          id: row.id,
          fields: {
            fullName: row.fullName,
            bloodGroup: row.bloodGroup,
            batch: row.batch,
            districtArea: row.districtArea,
            donationCount: row.donationCount,
            availabilityStatus: row.availabilityStatus,
            phoneNumber: row.phoneNumber,
            isVerifiedDonor: Boolean(row.isVerifiedDonor),
          },
        });
      } else if (selectedTable === 'blood_requests') {
        setEditingRow({
          id: row.id,
          fields: {
            hospitalLocation: row.hospitalLocation,
            unitsRequired: row.unitsRequired,
            urgency: row.urgency,
            status: row.status,
          },
        });
      } else if (selectedTable === 'notices') {
        setEditingRow({
          id: row.id,
          fields: {
            title: row.title,
            message: row.message,
            severity: row.severity,
            isActive: row.isActive,
            showBanner: row.showBanner,
          },
        });
      } else if (selectedTable === 'donation_camps') {
        setEditingRow({
          id: row.id,
          fields: {
            name: row.name,
            location: row.location,
            date: row.date,
            status: row.status,
          },
        });
      } else if (selectedTable === 'community_posts') {
        setEditingRow({
          id: row.id,
          fields: { content: row.content },
        });
      } else if (selectedTable === 'certificates') {
        setEditingRow({
          id: row.id,
          fields: {
            donorName: row.donorName,
            achievementName: row.achievementName,
          },
        });
      } else if (selectedTable === 'donation_records') {
        setEditingRow({
          id: row.id,
          fields: {
            location: row.location,
            date: row.date,
            bloodGroup: row.bloodGroup,
            status: row.status,
            verificationNotes: row.verificationNotes || '',
          },
        });
      } else if (selectedTable === 'notifications') {
        setEditingRow({
          id: row.id,
          fields: {
            title: row.title,
            message: row.message,
            isRead: Boolean(row.isRead),
          },
        });
      }
    };

    const getPrimaryLabel = (row: any): string =>
      row.fullName || row.title || row.name || row.hospitalLocation || row.achievementName || row.content || row.id;

    const getSecondaryLabel = (row: any): string => {
      if (selectedTable === 'donors') return `${row.bloodGroup} • ${row.role} • ${row.email}`;
      if (selectedTable === 'blood_requests') return `${row.bloodGroup} • ${row.unitsRequired} unit(s) • ${row.status}`;
      if (selectedTable === 'donation_records') return `Donor ${row.donorId} • #${row.donationNumber} • ${row.status}`;
      if (selectedTable === 'certificates') return `${row.donorName} • ${row.issueDate}`;
      if (selectedTable === 'community_posts') return `${row.authorName} • ${row.likesCount} likes`;
      if (selectedTable === 'donation_camps') return `${row.date} • ${row.location}`;
      if (selectedTable === 'notices') return `${row.severity} • ${row.isActive ? 'Active' : 'Inactive'}`;
      if (selectedTable === 'notifications') return `${row.type} • ${row.userId}`;
      return '';
    };

    const editableTables = new Set<CrudTableName>([
      'donors',
      'blood_requests',
      'donation_records',
      'notices',
      'donation_camps',
      'community_posts',
      'certificates',
      'notifications',
    ]);

    const totalTablePages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const safeTablePage = Math.min(tablePage, totalTablePages);
    const pagedRows = rows.slice((safeTablePage - 1) * PAGE_SIZE, safeTablePage * PAGE_SIZE);

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Database className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
              <span>Full Database Explorer (Super Admin CRUD)</span>
            </h2>
            <p className="text-xs opacity-70">
              Inspect, edit, or delete any record across all 8 platform tables. Every mutation is audit logged.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => {
                  setTableSearch(e.target.value);
                  setTablePage(1);
                }}
                placeholder="Filter records..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border text-xs focus:outline-none focus:border-[#761D32]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const keys = rows[0] ? Object.keys(rows[0]) : ['id'];
                const csv = [
                  keys.join(','),
                  ...rows.map((r) => keys.map((k) => escapeCsvValue((r as any)[k])).join(',')),
                ].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${selectedTable}-${Date.now()}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            {onCreateRecord && (
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg theme-accent-bg text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            )}
          </div>
        </div>

        {onCreateRecord && (
          <StudioCreateRecordModal
            isOpen={createModalOpen}
            table={selectedTable}
            onClose={() => setCreateModalOpen(false)}
            onSubmit={onCreateRecord}
          />
        )}

        <div className="flex flex-wrap gap-1.5 pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {(Object.keys(tableMap) as CrudTableName[]).map((tbl) => (
            <button
              key={tbl}
              onClick={() => {
                setSelectedTable(tbl);
                setConfirmDeleteId(null);
                setTablePage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                selectedTable === tbl
                  ? 'theme-accent-bg text-white'
                  : 'border opacity-75 hover:opacity-100'
              }`}
              style={
                selectedTable === tbl
                  ? undefined
                  : { backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }
              }
            >
              {tbl.replace('_', ' ')} ({tableMap[tbl].length})
            </button>
          ))}
        </div>

        <div
          className="border overflow-hidden divide-y"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          {pagedRows.length === 0 ? (
            <div className="p-8 text-center text-xs opacity-65">No matching records in {selectedTable}.</div>
          ) : (
            pagedRows.map((row) => {
              const isSelfDonor = selectedTable === 'donors' && row.id === currentDonorId;
              return (
                <div
                  key={row.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] opacity-60 px-1.5 py-0.5 rounded border" style={{ borderColor: 'var(--border-subtle)' }}>
                        {row.id}
                      </span>
                      <span className="font-semibold truncate">{getPrimaryLabel(row)}</span>
                    </div>
                    <p className="text-[11px] opacity-70 truncate mt-1">{getSecondaryLabel(row)}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {editableTables.has(selectedTable) && (
                      <button
                        onClick={() => openEditModal(row)}
                        className="px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}

                    {!isSelfDonor &&
                      (confirmDeleteId === row.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={async () => {
                              await onDeleteRecord(selectedTable, row.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#B92F45] text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Confirm</span>
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="p-1.5 rounded-lg border opacity-75 hover:opacity-100"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(row.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#B92F45]/35 text-[#B92F45] dark:text-[#F4A5B5] hover:bg-[#B92F45]/10 text-xs font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {totalTablePages > 1 && (
          <div className="flex items-center justify-between text-xs opacity-80">
            <span>
              Page {safeTablePage} of {totalTablePages} ({rows.length} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeTablePage <= 1}
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border disabled:opacity-40"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safeTablePage >= totalTablePages}
                onClick={() => setTablePage((p) => Math.min(totalTablePages, p + 1))}
                className="px-3 py-1 rounded-lg border disabled:opacity-40"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editingRow && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingRow(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
          >
            <div
              className="w-full max-w-md border p-6 shadow-2xl space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">Edit Record ({editingRow.id})</h3>
                <button onClick={() => setEditingRow(null)} className="p-1 opacity-70 hover:opacity-100">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {Object.entries(editingRow.fields).map(([key, val]) => (
                  <div key={key}>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider opacity-70 mb-1">
                      {key}
                    </label>
                    {typeof val === 'boolean' ? (
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={val}
                          onChange={(e) =>
                            setEditingRow({
                              ...editingRow,
                              fields: { ...editingRow.fields, [key]: e.target.checked },
                            })
                          }
                        />
                        <span>{val ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    ) : (
                      <input
                        type={typeof val === 'number' ? 'number' : 'text'}
                        value={String(val ?? '')}
                        onChange={(e) =>
                          setEditingRow({
                            ...editingRow,
                            fields: {
                              ...editingRow.fields,
                              [key]: typeof val === 'number' ? Number(e.target.value) : e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-xs"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 rounded-lg border text-xs font-medium"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await onEditRecord(selectedTable, editingRow.id, editingRow.fields);
                    setEditingRow(null);
                  }}
                  className="px-4 py-2 rounded-lg theme-accent-bg text-white text-xs font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =====================================
  // 2. ROLES & ACCESS CONTROL
  // =====================================
  if (section === 'roles_access') {
    const filteredUsers = donors.filter((d) =>
      `${d.fullName} ${d.email} ${d.role} ${d.batch}`.toLowerCase().includes(userSearch.trim().toLowerCase())
    );
    const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
    const safeUserPage = Math.min(userPage, totalUserPages);
    const pagedUsers = filteredUsers.slice((safeUserPage - 1) * PAGE_SIZE, safeUserPage * PAGE_SIZE);

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <UserCog className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
              <span>Roles &amp; Account Governance</span>
            </h2>
            <p className="text-xs opacity-70">
              Assign 3-tier access roles (President, General Secretary, Verification Admin, or Donor) or suspend accounts immediately.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => {
                setUserSearch(e.target.value);
                setUserPage(1);
              }}
              placeholder="Search name, email, role..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>
        </div>

        <div
          className="border overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <table className="w-full text-left text-xs">
            <thead className="border-b opacity-75" style={{ borderColor: 'var(--border-subtle)' }}>
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Account Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {pagedUsers.map((user) => {
                const isSelf = user.id === currentDonorId;
                return (
                  <tr key={user.id} style={{ borderColor: 'var(--border-subtle)' }}>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{user.fullName}</div>
                      <div className="text-[11px] opacity-65">
                        {user.bloodGroup} • {user.batch}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] opacity-85">{user.email}</td>
                    <td className="py-3 px-4">
                      {user.role === 'super_admin' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg border border-[#B92F45]/30 bg-[#B92F45]/10 text-[#B92F45] dark:text-[#F4A5B5] text-xs font-semibold">
                          Super Admin (Locked)
                        </span>
                      ) : (
                        <select
                          value={user.role}
                          disabled={isSelf}
                          onChange={(e) => onChangeUserRole(user.id, e.target.value as UserRole)}
                          className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-50"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <option value="donor">Donor</option>
                          <option value="admin">Admin (Verification Desk)</option>
                          <option value="secretary">General Secretary (Executive)</option>
                          <option value="president">President (Executive)</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          user.accountStatus === 'suspended'
                            ? 'bg-[#B92F45]/10 text-[#B92F45] dark:text-[#F4A5B5] border border-[#B92F45]/35'
                            : 'bg-[#EAF3EF] dark:bg-[#142921] text-[#234036] dark:text-[#A3D1BD] border border-[#8CA69A]/50'
                        }`}
                      >
                        {user.accountStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isSelf ? (
                        <button
                          onClick={() =>
                            onChangeUserStatus(
                              user.id,
                              user.accountStatus === 'suspended' ? 'active' : 'suspended'
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            user.accountStatus === 'suspended'
                              ? 'border-[#8CA69A]/60 text-[#234036] dark:text-[#A3D1BD] hover:bg-[#EAF3EF] dark:hover:bg-[#142921]'
                              : 'border-[#B92F45]/40 text-[#B92F45] dark:text-[#F4A5B5] hover:bg-[#B92F45]/10'
                          }`}
                        >
                          {user.accountStatus === 'suspended' ? 'Reactivate' : 'Suspend'}
                        </button>
                      ) : (
                        <span className="text-[11px] opacity-50">Current Session</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalUserPages > 1 && (
          <div className="flex items-center justify-between text-xs opacity-80">
            <span>
              Page {safeUserPage} of {totalUserPages} ({filteredUsers.length} users)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeUserPage <= 1}
                onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border disabled:opacity-40"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safeUserPage >= totalUserPages}
                onClick={() => setUserPage((p) => Math.min(totalUserPages, p + 1))}
                className="px-3 py-1 rounded-lg border disabled:opacity-40"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =====================================
  // 3. APPEARANCE & SITE STUDIO
  // =====================================
  if (section === 'appearance') {
    const colorTokens: Array<{ key: keyof SiteSettings; label: string }> = [
      { key: 'bgCanvas', label: 'Canvas Background' },
      { key: 'bgSurface', label: 'Card Surface' },
      { key: 'textPrimary', label: 'Primary Text' },
      { key: 'textMuted', label: 'Muted Text' },
      { key: 'accentPrimary', label: 'Primary Accent' },
      { key: 'accentSecondary', label: 'Secondary Accent' },
      { key: 'borderSubtle', label: 'Border Hairline' },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
              <span>Full Website Appearance &amp; Site Studio</span>
            </h2>
            <p className="text-xs opacity-70">
              Live-customize colors, light/dark mode, typography, layout scale, visibility, and institutional copy across the entire website.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                setSavingSettings(true);
                await onResetSiteSettings();
                setSavingSettings(false);
              }}
              className="px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              disabled={savingSettings}
              onClick={async () => {
                setSavingSettings(true);
                await onSaveSiteSettings(draftSettings);
                setSavingSettings(false);
              }}
              className="px-4 py-2 rounded-lg theme-accent-bg text-white text-xs font-semibold disabled:opacity-60"
            >
              {savingSettings ? 'Saving...' : 'Save & Publish Live'}
            </button>
          </div>
        </div>

        {/* Presets & Mode */}
        <div
          className="p-4 border space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider opacity-75">
              Theme Mode & Presets
            </span>
            <div className="flex items-center gap-1 p-1 rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
              {(['dark', 'light'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateDraft({ themeMode: m })}
                  className={`px-3 py-1 rounded text-xs font-semibold capitalize ${
                    draftSettings.themeMode === m ? 'theme-accent-bg text-white' : 'opacity-70'
                  }`}
                >
                  {m} Mode
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => updateDraft(preset.values)}
                className="p-2.5 rounded-xl border text-left hover:border-red-500/50 transition-colors"
                style={{
                  backgroundColor: preset.values.bgCanvas,
                  borderColor: preset.values.borderSubtle,
                  color: preset.values.textPrimary,
                }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: preset.values.accentPrimary }}
                  />
                  <span className="text-xs font-semibold truncate">{preset.name}</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono">{preset.values.accentPrimary}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Colors & Typography Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Color Pickers */}
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider opacity-75">Color Tokens</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {colorTokens.map(({ key, label }) => {
                const value = String(draftSettings[key] || '#000000');
                return (
                  <div key={key} className="space-y-1">
                    <label className="text-[11px] font-medium opacity-75 block">{label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
                        onChange={(e) => updateDraft({ [key]: e.target.value })}
                        className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => updateDraft({ [key]: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fonts & Scale */}
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider opacity-75">
              Typography & Layout Tokens
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-medium opacity-75 block mb-1">Display / Heading Font</label>
                <select
                  value={draftSettings.displayFont}
                  onChange={(e) => updateDraft({ displayFont: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  {DISPLAY_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium opacity-75 block mb-1">Body Font</label>
                <select
                  value={draftSettings.bodyFont}
                  onChange={(e) => updateDraft({ bodyFont: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  {BODY_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium opacity-75 block mb-1">Monospace Font</label>
                <select
                  value={draftSettings.monoFont}
                  onChange={(e) => updateDraft({ monoFont: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                >
                  {MONO_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-medium opacity-75 flex justify-between mb-1">
                    <span>Font Scale</span>
                    <span className="font-mono tabular-nums">{draftSettings.fontScale.toFixed(2)}x</span>
                  </label>
                  <input
                    type="range"
                    min="0.85"
                    max="1.2"
                    step="0.05"
                    value={draftSettings.fontScale}
                    onChange={(e) => updateDraft({ fontScale: Number(e.target.value) })}
                    className="w-full accent-[#761D32]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium opacity-75 flex justify-between mb-1">
                    <span>Card Radius</span>
                    <span className="font-mono tabular-nums">{draftSettings.borderRadius}px</span>
                  </label>
                  <input
                    type="range"
                    min="4"
                    max="28"
                    step="2"
                    value={draftSettings.borderRadius}
                    onChange={(e) => updateDraft({ borderRadius: Number(e.target.value) })}
                    className="w-full accent-[#761D32]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section Toggles & Institutional Copy */}
        <div
          className="p-4 border space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-xs font-bold uppercase tracking-wider opacity-75">
              Homepage Sections & Institutional Copy
            </h3>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.showEmergencyBanner}
                  onChange={(e) => updateDraft({ showEmergencyBanner: e.target.checked })}
                />
                <span>Emergency Banner</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.showLiveStats}
                  onChange={(e) => updateDraft({ showLiveStats: e.target.checked })}
                />
                <span>Live Stats</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.showJourneySection}
                  onChange={(e) => updateDraft({ showJourneySection: e.target.checked })}
                />
                <span>Journey Section</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Brand Name</label>
              <input
                type="text"
                value={draftSettings.brandName}
                onChange={(e) => updateDraft({ brandName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Brand Subtext</label>
              <input
                type="text"
                value={draftSettings.brandSubtext}
                onChange={(e) => updateDraft({ brandSubtext: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Hero Headline</label>
              <input
                type="text"
                value={draftSettings.heroHeadline}
                onChange={(e) => updateDraft({ heroHeadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Hero Highlight Line</label>
              <input
                type="text"
                value={draftSettings.heroHighlight}
                onChange={(e) => updateDraft({ heroHighlight: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] opacity-75 block mb-1">Hero Subheadline</label>
              <textarea
                rows={2}
                value={draftSettings.heroSubheadline}
                onChange={(e) => updateDraft({ heroSubheadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Helpline Phone</label>
              <input
                type="text"
                value={draftSettings.helplinePhone}
                onChange={(e) => updateDraft({ helplinePhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Helpline Email</label>
              <input
                type="text"
                value={draftSettings.helplineEmail}
                onChange={(e) => updateDraft({ helplineEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Hospital Office Address</label>
              <input
                type="text"
                value={draftSettings.helplineAddress}
                onChange={(e) => updateDraft({ helplineAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="text-[11px] opacity-75 block mb-1">Footer Tagline</label>
              <input
                type="text"
                value={draftSettings.footerTagline}
                onChange={(e) => updateDraft({ footerTagline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =====================================
  // 4. NOTIFICATION BROADCASTER
  // =====================================
  if (section === 'notifications') {
    const handleBroadcast = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!notifTitle.trim() || !notifMessage.trim()) return;
      setSendingNotif(true);
      await onBroadcastNotification({
        title: notifTitle.trim(),
        message: notifMessage.trim(),
        type: notifType,
        userId: notifTargetUser,
      });
      setNotifTitle('');
      setNotifMessage('');
      setSendingNotif(false);
    };

    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Send className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
            <span>Notification Broadcaster</span>
          </h2>
          <p className="text-xs opacity-70">
            Send real-time alerts into the Notification Bell drawer globally or to an individual donor.
          </p>
        </div>

        <form
          onSubmit={handleBroadcast}
          className="p-5 border space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider opacity-75 block mb-1">
                Alert Type
              </label>
              <select
                value={notifType}
                onChange={(e) => setNotifType(e.target.value as 'system' | 'notice' | 'emergency')}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="system">System Announcement</option>
                <option value="notice">Official Notice</option>
                <option value="emergency">Emergency Alert</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider opacity-75 block mb-1">
                Target Recipient
              </label>
              <select
                value={notifTargetUser}
                onChange={(e) => setNotifTargetUser(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="all">All SZMC Users (Global Broadcast)</option>
                {donors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName} ({d.bloodGroup} • {d.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider opacity-75 block mb-1">
              Notification Title
            </label>
            <input
              type="text"
              required
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="e.g. Emergency O- Reserve Mobilization"
              className="w-full px-3 py-2 rounded-lg border text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider opacity-75 block mb-1">
              Message
            </label>
            <textarea
              rows={3}
              required
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              placeholder="Enter notification details..."
              className="w-full px-3 py-2 rounded-lg border text-xs"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sendingNotif}
              className="px-4 py-2 rounded-lg theme-accent-bg text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sendingNotif ? 'Broadcasting...' : 'Broadcast Notification'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =====================================
  // 5. USER TRACKING & IMMUTABLE AUDIT LOGS
  // =====================================
  const filteredActivity = userActivityLogs.filter((l) => {
    const matchesEvent = eventFilter === 'all' || l.eventType === eventFilter;
    const matchesSearch = JSON.stringify(l).toLowerCase().includes(logSearch.trim().toLowerCase());
    return matchesEvent && matchesSearch;
  });

  const filteredAudit = adminAuditLogs.filter((l) =>
    JSON.stringify(l).toLowerCase().includes(logSearch.trim().toLowerCase())
  );

  const escapeCsvCell = (raw: unknown) => {
    const str = raw !== null && typeof raw === 'object' ? JSON.stringify(raw) : String(raw ?? '');
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const exportCsv = () => {
    const rows = trackingTab === 'activity' ? filteredActivity : filteredAudit;
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers.map((h) => escapeCsvCell(h)).join(','),
      ...rows.map((r) =>
        headers.map((h) => escapeCsvCell((r as Record<string, unknown>)[h])).join(',')
      ),
    ];
    const blob = new Blob(['\ufeff' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sondhani-${trackingTab}-logs.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalLogPages = Math.max(
    1,
    Math.ceil((trackingTab === 'activity' ? filteredActivity.length : filteredAudit.length) / PAGE_SIZE)
  );
  const safeLogPage = Math.min(logPage, totalLogPages);
  const pagedActivity = filteredActivity.slice((safeLogPage - 1) * PAGE_SIZE, safeLogPage * PAGE_SIZE);
  const pagedAudit = filteredAudit.slice((safeLogPage - 1) * PAGE_SIZE, safeLogPage * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
            <span>Legal User Tracking &amp; Audit Logs</span>
          </h2>
          <p className="text-xs opacity-70">
            Session activity, donor actions, device user-agent metadata, and immutable admin audit logs.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 self-start hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border self-start" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => {
              setTrackingTab('activity');
              setLogPage(1);
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold tabular-nums ${
              trackingTab === 'activity' ? 'theme-accent-bg text-white' : 'opacity-70'
            }`}
          >
            User Sessions & Actions ({userActivityLogs.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTrackingTab('audit');
              setLogPage(1);
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold tabular-nums ${
              trackingTab === 'audit' ? 'theme-accent-bg text-white' : 'opacity-70'
            }`}
          >
            Admin Audit Trail ({adminAuditLogs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {trackingTab === 'activity' && (
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setLogPage(1);
              }}
              className="px-2.5 py-2 rounded-lg border text-xs flex-1 sm:flex-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <option value="all">All Events</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="signup">Signup</option>
              <option value="blood_request">Blood Request</option>
              <option value="donation_submit">Donation Submit</option>
              <option value="emergency_pledge">Emergency Pledge</option>
              <option value="camp_register">Camp Register</option>
              <option value="profile_update">Profile Update</option>
            </select>
          )}
          <input
            type="text"
            value={logSearch}
            onChange={(e) => {
              setLogSearch(e.target.value);
              setLogPage(1);
            }}
            placeholder="Filter logs..."
            className="px-3 py-2 rounded-lg border text-xs flex-1 sm:w-48"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          />
        </div>
      </div>

      <div
        className="border overflow-x-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {trackingTab === 'activity' ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b opacity-75" style={{ borderColor: 'var(--border-subtle)' }}>
              <tr>
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Event</th>
                <th className="py-3 px-4 font-semibold">Summary</th>
                <th className="py-3 px-4 font-semibold">Device</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {pagedActivity.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center opacity-65">
                    No user activity events recorded yet. Sign in or perform donor actions to populate live tracking.
                  </td>
                </tr>
              ) : (
                pagedActivity.map((log) => (
                  <tr key={log.id} style={{ borderColor: 'var(--border-subtle)' }}>
                    <td className="py-3 px-4 font-mono text-[11px] tabular-nums whitespace-nowrap opacity-75">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{log.userEmail}</div>
                      <div className="text-[10px] uppercase opacity-65">{log.userRole}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded border text-[10px] font-semibold uppercase" style={{ borderColor: 'var(--border-subtle)' }}>
                        {log.eventType}
                      </span>
                    </td>
                    <td className="py-3 px-4">{log.summary}</td>
                    <td className="py-3 px-4 text-[11px] opacity-65 max-w-[200px] truncate">{log.deviceSummary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b opacity-75" style={{ borderColor: 'var(--border-subtle)' }}>
              <tr>
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Target</th>
                <th className="py-3 px-4 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {pagedAudit.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center opacity-65">
                    No admin audit actions recorded yet.
                  </td>
                </tr>
              ) : (
                pagedAudit.map((log) => (
                  <tr key={log.id} style={{ borderColor: 'var(--border-subtle)' }}>
                    <td className="py-3 px-4 font-mono text-[11px] tabular-nums whitespace-nowrap opacity-75">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{log.actorEmail}</div>
                      <div className="text-[10px] uppercase text-[#92621A] dark:text-amber-300 font-semibold">
                        {log.actorRole}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold">{log.action}</td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {log.targetTable}:{log.targetId}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] opacity-75 max-w-[240px] truncate">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {totalLogPages > 1 && (
        <div className="flex items-center justify-between text-xs opacity-80">
          <span>
            Page {safeLogPage} of {totalLogPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeLogPage <= 1}
              onClick={() => setLogPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border disabled:opacity-40"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safeLogPage >= totalLogPages}
              onClick={() => setLogPage((p) => Math.min(totalLogPages, p + 1))}
              className="px-3 py-1 rounded-lg border disabled:opacity-40"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <div className="p-3 rounded-xl border text-[11px] opacity-75 flex items-center gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <ShieldAlert className="w-4 h-4 text-[#92621A] dark:text-amber-300 shrink-0" />
        <span>Audit and activity logs are append-only and cannot be edited or deleted from the client UI.</span>
      </div>
    </div>
  );
};
