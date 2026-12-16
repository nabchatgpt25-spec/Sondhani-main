import React, { useState } from 'react';
import { ArrowRight, Ban, Flag, Loader2, ShieldCheck, X } from 'lucide-react';
import type { CommunityPost, Donor, ReportReason } from '../../types';
import { REPORT_REASON_OPTIONS } from './communityUtils';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface ReportPostModalProps {
  target: { post: CommunityPost; commentId?: string } | null;
  onClose: () => void;
  onSubmitReport: (payload: {
    postId: string;
    commentId?: string;
    reason: ReportReason;
    details?: string;
  }) => Promise<boolean> | void;
  onGoToBloodRequests: () => void;
}

export const ReportPostModal: React.FC<ReportPostModalProps> = ({
  target,
  onClose,
  onSubmitReport,
  onGoToBloodRequests,
}) => {
  const [reason, setReason] = useState<ReportReason>('blood_request_misplaced');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useModalScrollLock(Boolean(target));

  if (!target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const ok = await onSubmitReport({
        postId: target.post.id,
        commentId: target.commentId,
        reason,
        details: details.trim() || undefined,
      });
      if (ok !== false) {
        setDetails('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-post-title"
    >
      <div className="w-full sm:max-w-md bg-[var(--bg-surface)] border-t sm:border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#B92F45]" />
            <h3 id="report-post-title" className="text-sm font-bold text-[var(--text-primary)]">
              Report to Sondhani Moderators
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-inset)]"
            aria-label="Close report modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-[var(--text-muted)]">
            Reporting post by <strong className="text-[var(--text-primary)]">{target.post.authorName}</strong>. Reports
            are reviewed privately by Sondhani SZMC executives.
          </p>

          <div className="space-y-1.5">
            {REPORT_REASON_OPTIONS.map((opt) => (
              <label
                key={opt.id}
                className={`block p-3 rounded-xl border cursor-pointer transition-colors ${
                  reason === opt.id
                    ? 'border-[#761D32] bg-[#761D32]/5'
                    : 'border-[var(--border-subtle)] hover:bg-[var(--bg-inset)]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="report-reason"
                    value={opt.id}
                    checked={reason === opt.id}
                    onChange={() => setReason(opt.id)}
                    className="mt-0.5 accent-[#761D32]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{opt.label}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{opt.hint}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {reason === 'blood_request_misplaced' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToBloodRequests();
              }}
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-inset)] text-xs font-semibold text-[#761D32] flex items-center justify-between hover:bg-[var(--border-subtle)]/50"
            >
              <span>View dedicated Blood Requests page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Additional context (optional)
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share brief details to help moderators review quickly..."
              className="w-full p-2.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#761D32] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-inset)] min-h-[38px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#B92F45] hover:bg-[#962235] text-white text-xs font-semibold min-h-[38px] inline-flex items-center gap-1.5"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface BlockedMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  blockedDonorIds: string[];
  donors: Donor[];
  onUnblock: (donorId: string, donorName: string) => void;
}

export const BlockedMembersModal: React.FC<BlockedMembersModalProps> = ({
  isOpen,
  onClose,
  blockedDonorIds,
  donors,
  onUnblock,
}) => {
  useModalScrollLock(isOpen);

  if (!isOpen) return null;

  const blockedMembers = blockedDonorIds.map((id) => {
    const match = donors.find((d) => d.id === id);
    return {
      id,
      fullName: match?.fullName ?? 'Blocked Member',
      batch: match?.batch ?? '',
      avatarUrl: match?.avatarUrl,
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blocked-members-title"
    >
      <div className="w-full sm:max-w-md bg-[var(--bg-surface)] border-t sm:border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ban className="w-4 h-4 text-[#761D32]" />
            <h3 id="blocked-members-title" className="text-sm font-bold text-[var(--text-primary)]">
              Blocked Members
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-inset)]"
            aria-label="Close blocked members modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
          {blockedMembers.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#4B7564] mx-auto" />
              <p className="text-xs font-semibold text-[var(--text-primary)]">No blocked members</p>
              <p className="text-xs text-[var(--text-muted)]">
                If you block someone, their posts and comments will be hidden from your Community feed.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {blockedMembers.map((m) => (
                <div key={m.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {m.avatarUrl ? (
                      <img
                        src={m.avatarUrl}
                        alt={m.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)]"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-inset)] flex items-center justify-center text-xs font-bold text-[var(--text-muted)]">
                        {m.fullName.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{m.fullName}</p>
                      {m.batch && <p className="text-[11px] text-[var(--text-muted)]">{m.batch}</p>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnblock(m.id, m.fullName)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-inset)] hover:bg-[var(--border-subtle)]/60 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
