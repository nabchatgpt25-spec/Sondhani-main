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

interface BloodRequestsViewProps {
  requests: BloodRequest[];
  onSelectRequest: (request: BloodRequest) => void;
  onPostRequest: () => void;
  onNotify?: (message: string) => void;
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
  onSelectRequest,
  onPostRequest,
  onNotify,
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

  return (
    <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>24/7 SZMC Transfusion Dispatch Board</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Active Blood Requests
          </h1>
          <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
            Browse verified emergency and scheduled blood calls at Shaheed Ziaur Rahman Medical College Hospital, Bogura, and pledge a unit directly.
          </p>
        </div>

        <button
          onClick={onPostRequest}
          className="btn-tactile px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-700/30 flex items-center gap-2 shrink-0 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post Blood Request</span>
        </button>
      </div>

      {/* Live Dispatch Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-neutral-900/60 border border-white/10 p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Open Calls</div>
          <div className="text-xl font-black text-white tabular-nums mt-0.5">{summary.openCount}</div>
        </div>
        <div className="rounded-2xl bg-neutral-900/60 border border-red-500/20 p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-red-400">Critical SOS</div>
          <div className="text-xl font-black text-red-400 tabular-nums mt-0.5">{summary.criticalCount}</div>
        </div>
        <div className="rounded-2xl bg-neutral-900/60 border border-white/10 p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Units Needed</div>
          <div className="text-xl font-black text-amber-300 tabular-nums mt-0.5">{summary.totalUnits}</div>
        </div>
        <div className="rounded-2xl bg-neutral-900/60 border border-emerald-500/20 p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Units Pledged</div>
          <div className="text-xl font-black text-emerald-400 tabular-nums mt-0.5">{summary.totalPledged}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-neutral-900/80 border border-white/10 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ward, hospital location, patient details..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <select
            value={selectedUrgency}
            onChange={(e) => setSelectedUrgency(e.target.value as UrgencyLevel | 'ALL')}
            className="px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-red-500"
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
              onClick={() => setSelectedGroup('ALL')}
              className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold ${
                selectedGroup === 'ALL'
                  ? 'bg-red-600 text-white'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
              }`}
            >
              All Groups
            </button>
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                onClick={() => setSelectedGroup(bg)}
                className={`btn-tactile px-3 py-1.5 rounded-xl text-xs font-bold ${
                  selectedGroup === bg
                    ? 'bg-red-600 text-white'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {(summary.myPledgesCount > 0 || onlyMyPledges) && (
              <label className="flex items-center gap-2 text-xs text-emerald-300 cursor-pointer select-none font-medium">
                <input
                  type="checkbox"
                  checked={onlyMyPledges}
                  onChange={(e) => setOnlyMyPledges(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>My Pledges ({summary.myPledgesCount})</span>
              </label>
            )}
            <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showOpenOnly}
                onChange={(e) => setShowOpenOnly(e.target.checked)}
                className="w-4 h-4 accent-red-600"
              />
              <span>Show Open Requests Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-neutral-900/40 border border-white/10 p-12 text-center max-w-lg mx-auto space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Matching Blood Requests</h3>
          <p className="text-xs text-neutral-400">
            There are no requests matching your current filters right now.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGroup('ALL');
              setSelectedUrgency('ALL');
              setShowOpenOnly(true);
              setOnlyMyPledges(false);
              setQuery('');
            }}
            className="btn-tactile px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-white/10"
          >
            Reset Filters
          </button>
        </div>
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
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all duration-200 ${
                  isCriticalOpen
                    ? 'bg-gradient-to-br from-red-950/35 via-neutral-900/80 to-neutral-900 border-red-500/40 hover:border-red-400/60'
                    : 'bg-neutral-900/60 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`relative px-2 py-0.5 rounded text-[10px] font-black uppercase text-white inline-flex items-center gap-1 ${
                          req.urgency === 'critical'
                            ? 'bg-red-600'
                            : req.urgency === 'urgent'
                            ? 'bg-amber-600'
                            : 'bg-emerald-600'
                        }`}
                      >
                        {isCriticalOpen && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        )}
                        <span>{req.urgency}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-neutral-200 text-[10px] font-semibold uppercase">
                        {STATUS_LABELS[req.status] || req.status}
                      </span>
                      <span className="text-[10px] text-neutral-500 tabular-nums">
                        · {formatRelativeAge(req.createdAt)}
                      </span>
                    </div>

                    <div className="px-3 py-1 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white font-black text-sm shrink-0">
                      {req.bloodGroup}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-white">
                      {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'} Required
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Attendant: <span className="text-neutral-200 font-medium">{req.requesterName}</span>
                    </p>
                  </div>

                  <div className="space-y-1.5 text-xs text-neutral-300 border-y border-white/5 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="truncate">{req.hospitalLocation}</span>
                    </div>
                    <div className="flex items-center gap-2 text-amber-300">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {req.requiredDate} • {req.requiredTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono">{req.contactPhone}</span>
                    </div>
                  </div>

                  {/* Pledge Fill Progress */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400 tabular-nums">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-red-400" />
                        <span>
                          {req.responsesCount} of {req.unitsRequired} unit{req.unitsRequired > 1 ? 's' : ''} pledged
                        </span>
                      </span>
                      <span className="font-semibold text-neutral-300">{fillPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          fillPercent >= 100
                            ? 'bg-emerald-500'
                            : isCriticalOpen
                            ? 'bg-gradient-to-r from-red-600 to-rose-400'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  </div>

                  {req.additionalInfo && (
                    <p className="text-xs text-neutral-400 line-clamp-2">{req.additionalInfo}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyAlert(req)}
                    className="btn-tactile px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-white/10 flex items-center gap-1.5"
                    title="Copy formatted WhatsApp / Messenger emergency message"
                  >
                    {copiedId === req.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onSelectRequest(req)}
                    className={`btn-tactile flex-1 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                      req.hasPledged
                        ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/40'
                        : 'bg-red-600 hover:bg-red-500 text-white'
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
                        <span>View & Respond</span>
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

