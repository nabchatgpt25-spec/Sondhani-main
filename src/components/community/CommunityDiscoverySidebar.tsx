import React, { useMemo } from 'react';
import { isExecutiveRole } from '../../utils/rolePermissions';
import {
  Award,
  Ban,
  Check,
  CheckCircle2,
  Flame,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Certificate, CommunityPost, CommunityReport, CommunitySocialState, Donor } from '../../types';
import {
  ALL_POST_TYPE_LABELS,
  classifyMemberCohort,
  getCohortLabel,
  getMutualConnections,
} from './communityUtils';

interface CommunityDiscoverySidebarProps {
  currentDonor: Donor | null;
  donors: Donor[];
  posts: CommunityPost[];
  certificates: Certificate[];
  social: CommunitySocialState;
  onSelectDonor: (donor: Donor) => void;
  onFollowToggle: (donorId: string) => void;
  onJumpToPost: (postId: string) => void;
  onOpenBlockedModal: () => void;
  onResolveReport: (reportId: string, action: 'dismiss' | 'resolve' | 'remove_post') => void;
  onRequireAuth: () => void;
}

export const CommunityDiscoverySidebar: React.FC<CommunityDiscoverySidebarProps> = ({
  currentDonor,
  donors,
  posts,
  certificates,
  social,
  onSelectDonor,
  onFollowToggle,
  onJumpToPost,
  onOpenBlockedModal,
  onResolveReport,
  onRequireAuth,
}) => {
  const isStaff = isExecutiveRole(currentDonor?.role);
  const followingSet = useMemo(() => new Set(social.followingIds), [social.followingIds]);
  const blockedSet = useMemo(() => new Set(social.blockedDonorIds), [social.blockedDonorIds]);

  // 1. Suggested Connections (real unfollowed, unblocked, public/limited donors ranked by mutuals + batch/group + donations)
  const suggestedConnections = useMemo(() => {
    const candidates = donors.filter(
      (d) =>
        d.id !== currentDonor?.id &&
        d.accountStatus !== 'suspended' &&
        d.privacyLevel !== 'private' &&
        !blockedSet.has(d.id) &&
        !followingSet.has(d.id)
    );

    return candidates
      .map((donor) => {
        const mutuals = getMutualConnections(currentDonor?.id, donor.id, social.followingMap, donors);
        let score = mutuals.length * 40 + (donor.isVerifiedDonor ? 15 : 0) + Math.min(20, donor.donationCount);
        if (currentDonor && donor.batch === currentDonor.batch) score += 25;
        if (currentDonor && donor.bloodGroup === currentDonor.bloodGroup) score += 15;
        return { donor, mutuals, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [donors, currentDonor, blockedSet, followingSet, social.followingMap]);

  // 2. Trending Discussions & Stories (ranked by real reactions + comments)
  const trendingPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => {
        const scoreA = (a.likesCount ?? 0) + (a.comments?.length ?? 0) * 2 + (a.postType === 'discussion' ? 3 : 0);
        const scoreB = (b.likesCount ?? 0) + (b.comments?.length ?? 0) * 2 + (b.postType === 'discussion' ? 3 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 4);
  }, [posts]);

  // 3. Recent Verified Achievements & Milestones (derived strictly from real donors & certificates)
  const recentAchievements = useMemo(() => {
    const items: Array<{
      key: string;
      donor: Donor;
      title: string;
      subtitle: string;
      date: string;
    }> = [];
    const donorById = new Map<string, Donor>(donors.map((d) => [d.id, d]));
    const seenDonor = new Set<string>();

    for (const cert of certificates) {
      const donor = donorById.get(cert.donorId);
      if (!donor || blockedSet.has(donor.id) || seenDonor.has(donor.id)) continue;
      seenDonor.add(donor.id);
      items.push({
        key: `cert-${cert.id}`,
        donor,
        title: cert.achievementName,
        subtitle: `${cert.verifiedDonationCount} verified donations`,
        date: cert.issueDate,
      });
      if (items.length >= 4) break;
    }

    if (items.length < 4) {
      const sortedDonors = [...donors]
        .filter((d) => !blockedSet.has(d.id) && !seenDonor.has(d.id) && d.achievements.length > 0)
        .sort((a, b) => b.donationCount - a.donationCount);

      for (const donor of sortedDonors) {
        const topAch = donor.achievements[donor.achievements.length - 1];
        if (!topAch) continue;
        seenDonor.add(donor.id);
        items.push({
          key: `ach-${donor.id}-${topAch.id}`,
          donor,
          title: topAch.name,
          subtitle: `${donor.donationCount} verified donations`,
          date: topAch.unlockedAt ?? donor.lastDonationDate ?? '',
        });
        if (items.length >= 4) break;
      }
    }

    return items;
  }, [donors, certificates, blockedSet]);

  // 4. Active Members (ranked by real verified donations + community posts)
  const activeMembers = useMemo(() => {
    const postCountByAuthor = new Map<string, number>();
    for (const p of posts) {
      postCountByAuthor.set(p.authorId, (postCountByAuthor.get(p.authorId) ?? 0) + 1);
    }
    return donors
      .filter((d) => d.accountStatus !== 'suspended' && d.privacyLevel !== 'private' && !blockedSet.has(d.id))
      .map((d) => ({
        donor: d,
        postsCount: postCountByAuthor.get(d.id) ?? 0,
        activityScore: d.donationCount * 2 + (postCountByAuthor.get(d.id) ?? 0) * 5,
      }))
      .sort((a, b) => b.activityScore - a.activityScore)
      .slice(0, 5);
  }, [donors, posts, blockedSet]);

  // 5. Open Moderation Reports (staff only)
  const openReports: CommunityReport[] = useMemo(
    () => (social.reports ?? []).filter((r) => r.status === 'open'),
    [social.reports]
  );

  return (
    <aside className="space-y-4">
      {/* Staff Moderation Queue (only shown to admins/super_admins when open reports exist) */}
      {isStaff && openReports.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[#B92F45]/40 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B92F45] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Moderation Queue ({openReports.length})</span>
            </h3>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {openReports.slice(0, 4).map((rep) => (
              <div key={rep.id} className="py-2.5 first:pt-0 last:pb-0 space-y-2">
                <div className="text-xs space-y-0.5">
                  <p className="font-semibold text-[var(--text-primary)]">
                    {rep.reason.replace(/_/g, ' ')}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Reported by {rep.reporterName} · Author: {rep.targetName}
                  </p>
                  {rep.postExcerpt && (
                    <p className="text-[11px] text-[var(--text-muted)] italic line-clamp-2">
                      "{rep.postExcerpt}"
                    </p>
                  )}
                  {rep.details && (
                    <p className="text-[11px] text-[var(--text-primary)]">Note: {rep.details}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onJumpToPost(rep.postId)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[var(--bg-inset)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)]/60"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onResolveReport(rep.id, 'dismiss')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-inset)] inline-flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => onResolveReport(rep.id, 'remove_post')}
                    className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#B92F45] hover:bg-[#B92F45]/10 inline-flex items-center gap-1 ml-auto"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Suggested Connections */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#761D32]" />
            <span>Suggested Connections</span>
          </h3>
          {currentDonor && (
            <span className="text-[11px] text-[var(--text-muted)]">
              {social.followingIds.length} following
            </span>
          )}
        </div>

        {suggestedConnections.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            You are connected with all visible SZMC members in the directory.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {suggestedConnections.map(({ donor, mutuals }) => {
              const cohort = getCohortLabel(classifyMemberCohort(donor.batch, donor.role));
              return (
                <div
                  key={donor.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDonor(donor)}
                    className="flex items-center gap-2.5 min-w-0 text-left group"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={donor.avatarUrl}
                        alt={donor.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)]"
                      />
                      {donor.isVerifiedDonor && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#761D32] text-white flex items-center justify-center ring-2 ring-[var(--bg-surface)]">
                          <Check className="w-2 h-2 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[#761D32] truncate">
                        {donor.fullName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {donor.batch} · {donor.bloodGroup}
                        {mutuals.length > 0 ? ` · ${mutuals.length} mutual` : ` · ${cohort}`}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => (currentDonor ? onFollowToggle(donor.id) : onRequireAuth())}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#761D32] dark:text-[#E27B8C] hover:bg-[#761D32]/10 transition-colors min-h-[34px]"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Follow</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Trending Discussions & Stories */}
      {trendingPosts.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#761D32]" />
            <span>Trending in Community</span>
          </h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {trendingPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onJumpToPost(post.id)}
                className="w-full py-2.5 first:pt-0 last:pb-0 text-left group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)] truncate">{post.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{ALL_POST_TYPE_LABELS[post.postType]}</span>
                </div>
                <p className="text-xs text-[var(--text-primary)] group-hover:text-[#761D32] line-clamp-2 leading-snug">
                  {post.content}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[#B92F45]" />
                    {post.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" />
                    {post.comments.length}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recent Verified Achievements */}
      {recentAchievements.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Verified Milestones</span>
          </h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentAchievements.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectDonor(item.donor)}
                className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center gap-2.5 text-left group"
              >
                <img
                  src={item.donor.avatarUrl}
                  alt={item.donor.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[#761D32] truncate">
                    {item.donor.fullName}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">{item.title}</span>
                    {' · '}
                    {item.subtitle}
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-[#761D32] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Active Members */}
      {activeMembers.length > 0 && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4B7564] dark:text-[#8CA69A]" />
            <span>Active SZMC Members</span>
          </h3>
          <div className="divide-y divide-[var(--border-subtle)]">
            {activeMembers.map(({ donor, postsCount }) => {
              const isSelf = currentDonor?.id === donor.id;
              const isFollowing = followingSet.has(donor.id);
              const followerCount = social.followerCounts[donor.id] ?? 0;
              return (
                <div
                  key={donor.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDonor(donor)}
                    className="flex items-center gap-2.5 min-w-0 text-left group"
                  >
                    <img
                      src={donor.avatarUrl}
                      alt={donor.fullName}
                      className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[#761D32] truncate">
                        {donor.fullName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {donor.donationCount} donations
                        {postsCount > 0 ? ` · ${postsCount} ${postsCount === 1 ? 'post' : 'posts'}` : ''}
                        {followerCount > 0 ? ` · ${followerCount} followers` : ''}
                      </p>
                    </div>
                  </button>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => (currentDonor ? onFollowToggle(donor.id) : onRequireAuth())}
                      className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                        isFollowing
                          ? 'text-[var(--text-muted)] bg-[var(--bg-inset)]'
                          : 'text-[#761D32] hover:bg-[#761D32]/10'
                      }`}
                      aria-label={isFollowing ? `Unfollow ${donor.fullName}` : `Follow ${donor.fullName}`}
                    >
                      {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Trust & Safety Controls Footer */}
      {currentDonor && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Trust & Safety
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Sondhani Community is a verified space for SZMC donors, students, interns, and alumni.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onOpenBlockedModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-inset)] hover:bg-[var(--border-subtle)]/60 text-xs font-semibold text-[var(--text-primary)] transition-colors"
            >
              <Ban className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Blocked members ({social.blockedDonorIds.length})</span>
            </button>
          </div>
        </section>
      )}
    </aside>
  );
};
