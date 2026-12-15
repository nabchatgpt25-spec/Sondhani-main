import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldAlert,
  Search,
  MapPin,
  Clock,
  Phone,
  Users,
  Plus,
  CheckCircle2,
  Heart,
  Share2,
  Check,
} from 'lucide-react';
import { BloodGroup, BloodRequest, RequestStatus, UrgencyLevel } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { isPhoneMasked } from '../../utils/security';
import { BloodGroupBadge, Button, Card, EmptyState, Skeleton, StatusBadge } from '../ui';

interface BloodRequestsViewProps {
  requests: BloodRequest[];
  isLoading?: boolean;
  isSignedIn?: boolean;
  onSelectRequest: (request: BloodRequest) => void;
  onPostRequest: () => void;
  onNotify?: (message: string) => void;
  isOffline?: boolean;
}

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending Triage',
  verified: 'Verified',
  active: 'Active',
  partially_fulfilled: 'Partial Match',
  fulfilled: 'Fulfilled',
  rejected: 'Closed',
  expired: 'Expired',
};

function formatRelativeAge(isoDate?: string): string {
  if (!isoDate) return 'Active';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'Recent';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 2) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
}

export const BloodRequestsView: React.FC<BloodRequestsViewProps> = ({
  requests,
  isLoading = false,
  isSignedIn = false,
  onSelectRequest,
  onPostRequest,
  onNotify,
  isOffline,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyLevel | 'ALL'>('ALL');
  const [showOpenOnly, setShowOpenOnly] = useState(true);
  const [onlyMyPledges, setOnlyMyPledges] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const open = (requests || []).filter(
      (r) => r.status !== 'fulfilled' && r.status !== 'rejected' && r.status !== 'expired'
    );
    const critical = open.filter((r) => r.urgency === 'critical').length;
    const totalUnits = open.reduce((sum, r) => sum + (r.unitsRequired || 0), 0);
    const totalPledged = open.reduce((sum, r) => sum + (r.responsesCount || 0), 0);
    const myPledgesCount = (requests || []).filter((r) => r.hasPledged).length;
    return {
      openCount: open.length,
      criticalCount: critical,
      totalUnits,
      totalPledged,
      myPledgesCount,
    };
  }, [requests]);

  useEffect(() => {
    if (summary.myPledgesCount === 0 && onlyMyPledges) {
      setOnlyMyPledges(false);
    }
  }, [summary.myPledgesCount, onlyMyPledges]);

  const handleCopyAlert = async (req: BloodRequest) => {
    const shareText = [
      `[${req.urgency.toUpperCase()} BLOOD REQUEST — SONDHANI SZMC]`,
      `Blood Group: ${req.bloodGroup} (${req.unitsRequired} unit${req.unitsRequired > 1 ? 's' : ''})`,
      `Location: ${req.hospitalLocation}`,
      `When: ${req.requiredDate} • ${req.requiredTime}`,
      `Attendant: ${req.requesterName}`,
      `Respond on Sondhani SZMC: ${window.location.origin}/?tab=blood_requests`,
    ].join('\n');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareText);
      setCopiedId(req.id);
      onNotify?.('Emergency alert formatted & copied for WhatsApp / Messenger.');
      setTimeout(() => setCopiedId((prev) => (prev === req.id ? null : prev)), 2000);
    } catch {
      onNotify?.('Clipboard access is blocked in this browser — copy the request details directly.');
    }
  };

  const filtered = useMemo(() => {
    const urgencyRank: Record<UrgencyLevel, number> = { critical: 3, urgent: 2, normal: 1 };
    const list = (requests || []).filter((req) => {
      if (selectedGroup !== 'ALL' && req.bloodGroup !== selectedGroup) return false;
      if (selectedUrgency !== 'ALL' && req.urgency !== selectedUrgency) return false;
      if (onlyMyPledges && !req.hasPledged) return false;
      if (
        showOpenOnly &&
        (req.status === 'fulfilled' || req.status === 'rejected' || req.status === 'expired')
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${req.bloodGroup} ${req.hospitalLocation} ${req.requesterName} ${req.additionalInfo || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const aClosed = a.status === 'fulfilled' || a.status === 'rejected' || a.status === 'expired';
      const bClosed = b.status === 'fulfilled' || b.status === 'rejected' || b.status === 'expired';
      if (aClosed !== bClosed) return aClosed ? 1 : -1;
      const uDiff = urgencyRank[b.urgency] - urgencyRank[a.urgency];
      if (uDiff !== 0) return uDiff;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }, [requests, selectedGroup, selectedUrgency, showOpenOnly, onlyMyPledges, query]);

  const inputClass =
    'w-full py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]';

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[var(--accent-secondary)] uppercase tracking-[0.08em] mb-1.5">
            <ShieldAlert className="w-4 h-4" />
            <span>24/7 SZMC Transfusion Dispatch Board</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Active Blood Requests
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Browse verified emergency and scheduled blood calls at Shaheed Ziaur Rahman Medical College Hospital, Bogura, and pledge a unit directly.
          </p>
        </div>

        <Button
          variant="crimson"
          size="md"
          onClick={onPostRequest}
          leftIcon={<Plus className="w-4 h-4" />}
          className="shrink-0 self-start md:self-auto"
        >
          Post Blood Request
        </Button>
      </div>

      {isOffline && (
        <div className="rounded-xl bg-amber-950/30 border border-amber-500/50 p-4 text-amber-200 text-xs font-semibold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          <span>You are currently offline. Showing cached blood requests.</span>
        </div>
      )}

      {/* Live Dispatch Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <Card padding="sm">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Open Calls
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums mt-0.5">
            {summary.openCount}
          </div>
        </Card>
        <div className="rounded-[var(--radius-card)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] p-4">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Critical SOS
          </div>
          <div className="font-display text-2xl font-bold text-[var(--accent-secondary)] tabular-nums mt-0.5">
            {summary.criticalCount}
          </div>
        </div>
        <Card padding="sm">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Units Needed
          </div>
          <div className="font-display text-2xl font-bold text-[var(--status-warning-text)] tabular-nums mt-0.5">
            {summary.totalUnits}
          </div>
        </Card>
        <div className="rounded-[var(--radius-card)] bg-[var(--bg-surface)] border border-[var(--status-success-border)] p-4">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[var(--accent-sage-ink)]">
            Units Pledged
          </div>
          <div className="font-display text-2xl font-bold text-[var(--accent-sage-ink)] tabular-nums mt-0.5">
            {summary.totalPledged}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ward, hospital location, patient details..."
              className={`${inputClass} pl-10 pr-4`}
            />
          </div>

          <select
            aria-label="Filter by urgency level"
            value={selectedUrgency}
            onChange={(e) => setSelectedUrgency(e.target.value as UrgencyLevel | 'ALL')}
            className={`${inputClass} px-3.5`}
          >
            <option value="ALL">All Urgency Levels</option>
            <option value="critical">Critical Only</option>
            <option value="urgent">Urgent Only</option>
            <option value="normal">Scheduled / Normal</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedGroup('ALL')}
              className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedGroup === 'ALL'
                  ? 'bg-[#761D32] text-white'
                  : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] hover:bg-[#EFECE5]'
              }`}
            >
              All Groups
            </button>
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setSelectedGroup(bg)}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors ${
                  selectedGroup === bg
                    ? 'bg-[#761D32] text-white'
                    : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33] hover:border-[#761D32]/40'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {(summary.myPledgesCount > 0 || onlyMyPledges) && (
              <label className="flex items-center gap-2 text-xs text-[#234036] dark:text-[#A3D1BD] cursor-pointer select-none font-semibold">
                <input
                  type="checkbox"
                  checked={onlyMyPledges}
                  onChange={(e) => setOnlyMyPledges(e.target.checked)}
                  className="w-4 h-4 accent-[#3B6B58]"
                />
                <span>My Pledges ({summary.myPledgesCount})</span>
              </label>
            )}
            <label className="flex items-center gap-2 text-xs font-medium text-[#202A29] dark:text-[#F4F2ED] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showOpenOnly}
                onChange={(e) => setShowOpenOnly(e.target.checked)}
                className="w-4 h-4 accent-[#761D32]"
              />
              <span>Show Open Requests Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading && (requests || []).length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <Card key={i} padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-8 w-11" />
              </div>
              <Skeleton className="h-6 w-40" />
              <div className="space-y-2 py-2 border-y border-[var(--border-subtle)]">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
              <Skeleton className="h-9 w-full" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-7 h-7 text-[var(--accent-sage-ink)]" />}
          title="No Matching Blood Requests"
          description="There are no emergency or scheduled patient calls matching your current filters right now."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedGroup('ALL');
                setSelectedUrgency('ALL');
                setShowOpenOnly(true);
                setOnlyMyPledges(false);
                setQuery('');
              }}
            >
              Reset Filters
            </Button>
          }
          className="max-w-lg mx-auto"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((req) => {
            const isClosed =
              req.status === 'fulfilled' || req.status === 'rejected' || req.status === 'expired';
            const isCriticalOpen = req.urgency === 'critical' && !isClosed;
            const fillPercent = Math.min(
              100,
              Math.round((req.responsesCount / Math.max(1, req.unitsRequired)) * 100)
            );
            return (
              <div
                key={req.id}
                className={`rounded-[var(--radius-lg)] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isCriticalOpen
                    ? 'bg-[var(--bg-surface)] border-[var(--accent-secondary)]/50 hover:border-[var(--accent-secondary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge
                        label={req.urgency}
                        tone={
                          req.urgency === 'critical'
                            ? 'danger'
                            : req.urgency === 'urgent'
                            ? 'warning'
                            : 'success'
                        }
                        liveDot={isCriticalOpen}
                      />
                      <span className="text-[10px] font-mono font-semibold uppercase text-[var(--text-muted)]">
                        {STATUS_LABELS[req.status] || req.status}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
                        · {formatRelativeAge(req.createdAt)}
                      </span>
                    </div>

                    <BloodGroupBadge bloodGroup={req.bloodGroup} size="md" />
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-[#202A29] dark:text-[#F4F2ED]">
                      {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'} Required
                    </h3>
                    <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                      Attendant:{' '}
                      <span className="text-[#202A29] dark:text-[#F4F2ED] font-medium">
                        {req.requesterName}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#525E5C] dark:text-[#9BA6A3] border-y border-[#E2DDD5] dark:border-[#232B33] py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#B92F45] dark:text-[#F87171] shrink-0" />
                      <span className="truncate font-medium text-[#202A29] dark:text-[#F4F2ED]">
                        {req.hospitalLocation}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#92621A] dark:text-[#FBBF24]">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="tabular-nums">
                        {req.requiredDate} · {req.requiredTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#234036] dark:text-[#A3D1BD]">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      {isPhoneMasked(req.contactPhone) ? (
                        <span className="font-mono text-[#525E5C] dark:text-[#9BA6A3]">
                          {req.contactPhone} · {isSignedIn ? 'Pledge to reveal' : 'Sign in & pledge'}
                        </span>
                      ) : (
                        <span className="font-mono font-semibold">{req.contactPhone}</span>
                      )}
                    </div>
                  </div>

                  {/* Pledge Fill Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
                        <span>
                          {req.responsesCount} of {req.unitsRequired} unit{req.unitsRequired > 1 ? 's' : ''} pledged
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                        {fillPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          fillPercent >= 100
                            ? 'bg-[#3B6B58] dark:bg-[#8CA69A]'
                            : isCriticalOpen
                            ? 'bg-[#B92F45]'
                            : 'bg-[#D97706]'
                        }`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  </div>

                  {req.additionalInfo && (
                    <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] line-clamp-2">
                      {req.additionalInfo}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyAlert(req)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold border border-[#E2DDD5] dark:border-[#232B33] flex items-center gap-1.5 transition-colors"
                    title="Copy formatted WhatsApp / Messenger emergency message"
                  >
                    {copiedId === req.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3B6B58] dark:text-[#A3D1BD]" />
                        <span className="text-[#234036] dark:text-[#A3D1BD]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectRequest(req)}
                    className={`min-h-[40px] flex-1 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      req.hasPledged
                        ? 'bg-[#8CA69A]/20 text-[#234036] dark:text-[#A3D1BD] border border-[#8CA69A]/45'
                        : 'bg-[#B92F45] hover:bg-[#9E2438] text-white'
                    }`}
                  >
                    {req.hasPledged ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Pledged</span>
                      </>
                    ) : (
                      <>
                        <Heart className="w-3.5 h-3.5 fill-white" />
                        <span>View &amp; Respond</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
