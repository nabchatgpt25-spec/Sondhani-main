import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Flag,
  Loader2,
  MessageSquare,
  Pin,
  PinOff,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AuthUser,
  Certificate,
  CertificateTemplateConfig,
  CommunityPost,
  CommunityReport,
  Donor,
} from '../../types';
import { getRoleLabel, getRoleShortBadge } from '../../utils/rolePermissions';
import { CertificateTemplateCustomizer } from './CertificateTemplateCustomizer';

export type ExecutiveSection = 'certificates_issue' | 'community_mod' | 'manage_admins';

interface ExecutiveAdminPanelsProps {
  section: ExecutiveSection;
  authUser: AuthUser;
  donors: Donor[];
  certificates: Certificate[];
  posts: CommunityPost[];
  communityReports: CommunityReport[];
  onIssueCertificate: (payload: {
    donorId: string;
    achievementName: string;
    authorizedSigner?: string;
    notes?: string;
  }) => Promise<{ ok: boolean; certificate?: Certificate; error?: string }>;
  onDeletePost: (postId: string) => Promise<void>;
  onPinPost: (postId: string) => Promise<void>;
  onResolveReport: (
    reportId: string,
    action: 'dismiss' | 'resolve' | 'remove_post'
  ) => Promise<void>;
  onManageNormalAdminRole: (
    donorId: string,
    role: 'donor' | 'admin'
  ) => Promise<{ ok: boolean; error?: string }>;
  certificateTemplate?: Partial<CertificateTemplateConfig> | null;
  accessToken?: string | null;
  onSaveCertificateTemplate?: (
    template: CertificateTemplateConfig
  ) => Promise<{ ok: boolean; error?: string }>;
  onResetCertificateTemplate?: () => Promise<{ ok: boolean; error?: string }>;
  onNotify?: (msg: string) => void;
}

const CERTIFICATE_PRESETS = [
  'CERTIFICATE OF HONOUR',
  'VOLUNTARY BLOOD DONATION',
  'EMERGENCY LIFESAVER COMMENDATION',
  'DEDICATED SONDHANI VOLUNTEER',
  'BLOOD CAMP ORGANIZER AWARD',
  'HUMANITARIAN RELIEF SERVICE',
];

export const ExecutiveAdminPanels: React.FC<ExecutiveAdminPanelsProps> = ({
  section,
  authUser,
  donors,
  certificates,
  posts,
  communityReports,
  onIssueCertificate,
  onDeletePost,
  onPinPost,
  onResolveReport,
  onManageNormalAdminRole,
  certificateTemplate,
  accessToken,
  onSaveCertificateTemplate,
  onResetCertificateTemplate,
  onNotify,
}) => {
  // Certificate Issuance state
  const [certSubTab, setCertSubTab] = useState<'issue' | 'customize'>('issue');
  const [certDonorSearch, setCertDonorSearch] = useState('');
  const [selectedDonorId, setSelectedDonorId] = useState('');
  const [achievementTitle, setAchievementTitle] = useState(CERTIFICATE_PRESETS[0]);
  const [customTitle, setCustomTitle] = useState('');
  const [signerOverride, setSignerOverride] = useState(
    `${authUser.fullName} (${getRoleLabel(authUser.role)}, Sondhani SZMC)`
  );
  const [citationNotes, setCitationNotes] = useState('');
  const [issuingCert, setIssuingCert] = useState(false);
  const [certFeedback, setCertFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [certListSearch, setCertListSearch] = useState('');

  // Community Moderation state
  const [modTab, setModTab] = useState<'posts' | 'reports'>('posts');
  const [postSearch, setPostSearch] = useState('');
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);

  // Manage Admins state
  const [teamSearch, setTeamSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState<'all' | 'admins' | 'donors'>('all');
  const [busyRoleId, setBusyRoleId] = useState<string | null>(null);
  const [roleFeedback, setRoleFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const filteredCertDonors = useMemo(() => {
    const q = certDonorSearch.trim().toLowerCase();
    return donors
      .filter(
        (d) =>
          !q ||
          d.fullName.toLowerCase().includes(q) ||
          d.email.toLowerCase().includes(q) ||
          d.batch.toLowerCase().includes(q) ||
          d.bloodGroup.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [donors, certDonorSearch]);

  const filteredCerts = useMemo(() => {
    const q = certListSearch.trim().toLowerCase();
    return certificates.filter(
      (c) =>
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.donorName.toLowerCase().includes(q) ||
        c.achievementName.toLowerCase().includes(q)
    );
  }, [certificates, certListSearch]);

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return posts.filter(
      (p) =>
        !q ||
        p.authorName.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.postType.toLowerCase().includes(q)
    );
  }, [posts, postSearch]);

  const openReports = useMemo(
    () => communityReports.filter((r) => r.status === 'open'),
    [communityReports]
  );

  const teamMembers = useMemo(() => {
    const q = teamSearch.trim().toLowerCase();
    return donors.filter((d) => {
      const matchesFilter =
        teamFilter === 'all'
          ? true
          : teamFilter === 'admins'
          ? d.role === 'admin'
          : d.role === 'donor';
      const matchesQuery =
        !q ||
        d.fullName.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.batch.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [donors, teamSearch, teamFilter]);

  // ========================================================
  // 1. CERTIFICATE ISSUANCE STUDIO
  // ========================================================
  if (section === 'certificates_issue') {
    const selectedDonor = donors.find((d) => d.id === selectedDonorId);

    const handleSubmitCertificate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedDonorId) {
        setCertFeedback({ ok: false, msg: 'Please select a donor from the list first.' });
        return;
      }
      const finalTitle =
        achievementTitle === '__custom__' ? customTitle.trim() : achievementTitle;
      if (!finalTitle) {
        setCertFeedback({ ok: false, msg: 'Please enter a certificate title.' });
        return;
      }
      setIssuingCert(true);
      setCertFeedback(null);
      try {
        const res = await onIssueCertificate({
          donorId: selectedDonorId,
          achievementName: finalTitle,
          authorizedSigner: signerOverride.trim() || undefined,
          notes: citationNotes.trim() || undefined,
        });
        if (res.ok && res.certificate) {
          setCertFeedback({
            ok: true,
            msg: `Issued certificate ${res.certificate.id} to ${res.certificate.donorName}.`,
          });
          setCitationNotes('');
        } else {
          setCertFeedback({ ok: false, msg: res.error || 'Failed to issue certificate.' });
        }
      } finally {
        setIssuingCert(false);
      }
    };

    return (
      <div className="space-y-5">
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#111218] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setCertSubTab('issue')}
            className={`rounded-lg px-4 py-2 transition-colors whitespace-nowrap ${
              certSubTab === 'issue'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Issue &amp; Registry
          </button>
          <button
            type="button"
            onClick={() => setCertSubTab('customize')}
            className={`rounded-lg px-4 py-2 transition-colors whitespace-nowrap ${
              certSubTab === 'customize'
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Customize Template
          </button>
        </div>

        {certSubTab === 'customize' &&
        onSaveCertificateTemplate &&
        onResetCertificateTemplate ? (
          <CertificateTemplateCustomizer
            template={certificateTemplate}
            certificates={certificates}
            donors={donors}
            accessToken={accessToken}
            onSaveTemplate={onSaveCertificateTemplate}
            onResetTemplate={onResetCertificateTemplate}
            onNotify={onNotify}
          />
        ) : (
          <div className="space-y-6">
        <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Issue Official Certificate</h2>
                <p className="text-xs text-slate-400">
                  Generate a QR-verifiable Sondhani SZMC Certificate of Honour signed by{' '}
                  {getRoleLabel(authUser.role)}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-300 tabular-nums">
              {certificates.length} Total Issued
            </span>
          </div>

          <form onSubmit={handleSubmitCertificate} className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Donor Selector */}
            <div className="space-y-3 lg:col-span-5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                1. Select Registered Member
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={certDonorSearch}
                  onChange={(e) => setCertDonorSearch(e.target.value)}
                  placeholder="Search donor by name, batch, email..."
                  className="w-full rounded-xl border border-white/10 bg-[#111218] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div className="max-h-60 space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.07] bg-[#12131B] p-2">
                {filteredCertDonors.map((donor) => {
                  const active = selectedDonorId === donor.id;
                  return (
                    <button
                      key={donor.id}
                      type="button"
                      onClick={() => setSelectedDonorId(donor.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border border-violet-400/50 bg-violet-600/20 text-white'
                          : 'border border-transparent text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={donor.avatarUrl}
                          alt={donor.fullName}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {donor.fullName}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {donor.batch} · {donor.bloodGroup} · {donor.donationCount} donations
                          </p>
                        </div>
                      </div>
                      {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-300" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Certificate Details */}
            <div className="space-y-4 lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    2. Award / Certificate Title
                  </label>
                  <select
                    value={achievementTitle}
                    onChange={(e) => setAchievementTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                  >
                    {CERTIFICATE_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                    <option value="__custom__">Custom Title...</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    3. Authorized Signer
                  </label>
                  <input
                    type="text"
                    value={signerOverride}
                    onChange={(e) => setSignerOverride(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>

              {achievementTitle === '__custom__' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Custom Certificate Title
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g., SPECIAL HUMANITARIAN HONOUR 2026"
                    className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Notification Citation Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={citationNotes}
                  onChange={(e) => setCitationNotes(e.target.value)}
                  placeholder="Optional commendation message sent with the certificate notification..."
                  className="w-full rounded-xl border border-white/10 bg-[#111218] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              {selectedDonor && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-400/25 bg-violet-500/10 px-4 py-3 text-xs text-violet-100">
                  <span>
                    Recipient: <strong>{selectedDonor.fullName}</strong> ({selectedDonor.bloodGroup}{' '}
                    · {selectedDonor.batch})
                  </span>
                  <span className="font-mono tabular-nums">
                    {selectedDonor.donationCount} verified donations
                  </span>
                </div>
              )}

              {certFeedback && (
                <div
                  className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                    certFeedback.ok
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {certFeedback.msg}
                </div>
              )}

              <button
                type="submit"
                disabled={issuingCert || !selectedDonorId}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {issuingCert ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Award className="h-4 w-4" />
                )}
                <span>Issue Official Certificate</span>
              </button>
            </div>
          </form>
        </div>

        {/* Issued Certificates Registry */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#181923]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
            <h3 className="text-sm font-bold text-white">Issued Certificates Registry</h3>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={certListSearch}
                onChange={(e) => setCertListSearch(e.target.value)}
                placeholder="Search serial or recipient..."
                className="w-full rounded-lg border border-white/10 bg-[#111218] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#14151E] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Certificate ID</th>
                  <th className="px-5 py-3">Recipient</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Signer</th>
                  <th className="px-5 py-3">Issued</th>
                  <th className="px-5 py-3 text-right">Verify</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredCerts.map((cert) => (
                  <tr key={cert.id} className="hover:bg-white/[0.025]">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-violet-300 tabular-nums">
                      {cert.id}
                    </td>
                    <td className="px-5 py-3 font-medium text-white">{cert.donorName}</td>
                    <td className="px-5 py-3 text-xs text-slate-300">{cert.achievementName}</td>
                    <td className="px-5 py-3 text-xs text-slate-400">{cert.authorizedSigner}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400 tabular-nums">
                      {cert.issueDate}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <a
                        href={`/?cert=${encodeURIComponent(cert.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-violet-600/20 hover:text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Verify
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
          </div>
        )}
      </div>
    );
  }

  // ========================================================
  // 2. COMMUNITY POST MODERATION & REPORTS
  // ========================================================
  if (section === 'community_mod') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#181923] p-5">
          <div>
            <h2 className="text-lg font-bold text-white">Community Post Moderation</h2>
            <p className="text-xs text-slate-400">
              Review, pin announcements, resolve safety flags, or remove any community post.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#111218] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setModTab('posts')}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                modTab === 'posts'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Posts ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setModTab('reports')}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                modTab === 'reports'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Flagged Reports ({openReports.length})
            </button>
          </div>
        </div>

        {modTab === 'posts' ? (
          <div className="space-y-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={postSearch}
                onChange={(e) => setPostSearch(e.target.value)}
                placeholder="Search posts by author, type, or keyword..."
                className="w-full rounded-xl border border-white/10 bg-[#181923] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>

            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-10 text-center text-sm text-slate-400">
                No community posts match your search.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredPosts.map((post) => {
                  const isConfirming = confirmDeletePostId === post.id;
                  const isBusy = busyPostId === post.id;
                  return (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#181923] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.authorAvatar}
                            alt={post.authorName}
                            className="h-10 w-10 rounded-full border border-white/10 object-cover"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-white">{post.authorName}</span>
                              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                                {post.postType}
                              </span>
                              {post.isPinned && (
                                <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                                  Pinned
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400">
                              {post.authorBatch} · {post.authorBloodGroup} · {post.timestamp}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              setBusyPostId(post.id);
                              try {
                                await onPinPost(post.id);
                              } finally {
                                setBusyPostId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-violet-600/20 hover:text-white"
                          >
                            {post.isPinned ? (
                              <>
                                <PinOff className="h-3.5 w-3.5" /> Unpin
                              </>
                            ) : (
                              <>
                                <Pin className="h-3.5 w-3.5" /> Pin
                              </>
                            )}
                          </button>

                          {!isConfirming ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeletePostId(post.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-600 hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove Post
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  setBusyPostId(post.id);
                                  try {
                                    await onDeletePost(post.id);
                                    setConfirmDeletePostId(null);
                                  } finally {
                                    setBusyPostId(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  'Confirm Delete'
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePostId(null)}
                                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                        {post.content}
                      </p>

                      {post.imageUrl && (
                        <img
                          src={post.imageUrl}
                          alt="Post attachment"
                          className="mt-3 max-h-56 rounded-xl border border-white/10 object-cover"
                        />
                      )}

                      <div className="mt-3 flex items-center gap-4 border-t border-white/[0.06] pt-3 text-xs text-slate-400">
                        <span className="font-mono tabular-nums">{post.likesCount} reactions</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {post.comments.length} comments
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {communityReports.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-10 text-center text-sm text-slate-400">
                No community safety reports submitted.
              </div>
            ) : (
              communityReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#181923] p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Flag className="h-4 w-4 text-rose-400" />
                      <span className="text-sm font-semibold text-white">
                        Reported {rep.targetName}
                      </span>
                      <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-rose-300">
                        {rep.reason.replace(/_/g, ' ')}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-300">
                        {rep.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Flagged by {rep.reporterName} · {rep.postExcerpt || 'No excerpt'}
                    </p>
                    {rep.details && <p className="text-xs text-slate-300">{rep.details}</p>}
                  </div>

                  {rep.status === 'open' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, 'dismiss')}
                        className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, 'resolve')}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                      >
                        Mark Resolved
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, 'remove_post')}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Remove Post
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // ========================================================
  // 3. MAKE / MANAGE ADMINS (EXECUTIVE APPOINTMENT DESK)
  // ========================================================
  const currentAdmins = donors.filter((d) => d.role === 'admin').length;
  const executiveCount = donors.filter(
    (d) => d.role === 'president' || d.role === 'secretary' || d.role === 'super_admin'
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Make &amp; Manage Verification Admins</h2>
              <p className="text-xs text-slate-400">
                Appoint registered donors as standard Verification Admins (or revoke Admin access).
                Super Admin, President, and Secretary seats remain protected.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-cyan-300 tabular-nums">
              {currentAdmins} Verification Admins
            </span>
            <span className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-3 py-1.5 text-violet-300 tabular-nums">
              {executiveCount} Executive / Super
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={teamSearch}
              onChange={(e) => setTeamSearch(e.target.value)}
              placeholder="Search member by name, batch, or email..."
              className="w-full rounded-xl border border-white/10 bg-[#111218] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#111218] p-1 text-xs font-semibold">
            {(
              [
                ['all', 'All Members'],
                ['admins', 'Current Admins'],
                ['donors', 'Regular Donors'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTeamFilter(val)}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  teamFilter === val
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {roleFeedback && (
          <div
            className={`mt-4 rounded-xl border px-4 py-2.5 text-xs font-medium ${
              roleFeedback.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {roleFeedback.msg}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#181923]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#14151E] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Batch &amp; Group</th>
                <th className="px-5 py-3">Current Role</th>
                <th className="px-5 py-3 text-right">Admin Authority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {teamMembers.map((member) => {
                const isProtected =
                  member.role === 'super_admin' ||
                  member.role === 'president' ||
                  member.role === 'secretary' ||
                  member.id === authUser.donorId;
                const isNormalAdmin = member.role === 'admin';
                const isBusy = busyRoleId === member.id;

                return (
                  <tr key={member.id} className="hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatarUrl}
                          alt={member.fullName}
                          className="h-9 w-9 rounded-full border border-white/10 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-white">{member.fullName}</p>
                          <p className="text-xs text-slate-400">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-300">
                      {member.batch} · {member.bloodGroup}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          member.role === 'super_admin'
                            ? 'border-violet-400/35 bg-violet-500/15 text-violet-200'
                            : member.role === 'president' || member.role === 'secretary'
                            ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                            : member.role === 'admin'
                            ? 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200'
                            : 'border-white/10 bg-white/[0.04] text-slate-300'
                        }`}
                      >
                        {member.role === 'admin' ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Shield className="h-3 w-3" />
                        )}
                        {getRoleShortBadge(member.role)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {isProtected ? (
                        <span className="text-xs font-medium text-slate-500">
                          Protected Seat
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            const nextRole: 'donor' | 'admin' = isNormalAdmin ? 'donor' : 'admin';
                            setBusyRoleId(member.id);
                            setRoleFeedback(null);
                            try {
                              const res = await onManageNormalAdminRole(member.id, nextRole);
                              if (res.ok) {
                                setRoleFeedback({
                                  ok: true,
                                  msg:
                                    nextRole === 'admin'
                                      ? `${member.fullName} is now a Verification Admin.`
                                      : `${member.fullName} has been returned to Voluntary Donor.`,
                                });
                              } else {
                                setRoleFeedback({
                                  ok: false,
                                  msg: res.error || 'Could not update role.',
                                });
                              }
                            } finally {
                              setBusyRoleId(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                            isNormalAdmin
                              ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-600 hover:text-white'
                              : 'bg-violet-600 text-white hover:bg-violet-500'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isNormalAdmin ? (
                            <>
                              <UserMinus className="h-3.5 w-3.5" /> Remove Admin
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3.5 w-3.5" /> Make Admin
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
