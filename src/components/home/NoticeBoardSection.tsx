import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, FileText, Printer, X } from 'lucide-react';
import { HomepageCopyContent, Notice, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface NoticeBoardSectionProps {
  notices: Notice[];
  siteSettings?: SiteSettings;
  homepageContent?: HomepageCopyContent;
  onNotify?: (msg: string) => void;
}

function formatNoticeDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 10) || '—';
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildOfficialCircularHtml(notice: Notice, siteSettings: SiteSettings): string {
  const formattedDate = formatNoticeDate(notice.createdAt);
  const severityLabel =
    notice.severity === 'critical'
      ? 'CRITICAL OFFICIAL CIRCULAR'
      : notice.severity === 'urgent'
      ? 'URGENT UNIT NOTICE'
      : 'OFFICIAL UNIT CIRCULAR';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(notice.title)} — ${escapeHtml(siteSettings.brandName)}</title>
  <style>
    body { font-family: Georgia, 'Times New Roman', serif; margin: 0; padding: 36px; background: #faf8f5; color: #1a2024; }
    .sheet { max-width: 780px; margin: 0 auto; background: #ffffff; border: 1px solid #dfd9cf; padding: 44px 48px; }
    .topbar { border-bottom: 3px solid #c81e2b; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
    .brand { font-size: 24px; font-weight: 700; color: #761d32; margin: 0; }
    .sub { font-family: Arial, sans-serif; font-size: 12px; color: #5b6563; margin-top: 4px; }
    .meta { font-family: monospace; font-size: 12px; color: #5b6563; text-align: right; }
    .kicker { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.1em; font-weight: 700; color: #c81e2b; margin-bottom: 10px; }
    h1 { font-size: 22px; line-height: 1.35; margin: 0 0 18px; color: #141a1d; }
    .body { font-family: Arial, sans-serif; font-size: 15px; line-height: 1.8; color: #2b3534; white-space: pre-wrap; margin-bottom: 32px; }
    .footer { border-top: 1px solid #e6e0d6; padding-top: 18px; font-family: Arial, sans-serif; font-size: 12px; color: #5b6563; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    @media print { body { background: #ffffff; padding: 0; } .sheet { border: none; padding: 24px; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="topbar">
      <div>
        <p class="brand">${escapeHtml(siteSettings.brandName)}</p>
        <p class="sub">${escapeHtml(siteSettings.brandSubtext)} · ${escapeHtml(siteSettings.helplineAddress)}</p>
      </div>
      <div class="meta">
        <div>Ref: ${escapeHtml(notice.id.toUpperCase())}</div>
        <div>Date: ${escapeHtml(formattedDate)}</div>
      </div>
    </div>
    <div class="kicker">${severityLabel}</div>
    <h1>${escapeHtml(notice.title)}</h1>
    <div class="body">${escapeHtml(notice.message)}</div>
    <div class="footer">
      <div>Issued by: <strong>${escapeHtml(notice.createdBy)}</strong> (${escapeHtml(notice.createdByRole.replace('_', ' '))})</div>
      <div>24/7 Helpline: ${escapeHtml(siteSettings.helplinePhone)} · ${escapeHtml(siteSettings.helplineEmail)}</div>
    </div>
  </div>
</body>
</html>`;
}

export const NoticeBoardSection: React.FC<NoticeBoardSectionProps> = ({
  notices,
  siteSettings = DEFAULT_SITE_SETTINGS,
  homepageContent,
  onNotify,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<Notice | null>(null);

  useModalScrollLock(Boolean(previewNotice));

  useEffect(() => {
    if (!previewNotice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewNotice(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewNotice]);

  const activeNotices = useMemo(() => {
    const now = Date.now();
    return notices
      .filter((n) => {
        if (!n.isActive) return false;
        if (n.expiresAt) {
          const exp = new Date(n.expiresAt).getTime();
          if (!Number.isNaN(exp) && exp < now) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notices]);

  const visibleNotices = showAll ? activeNotices : activeNotices.slice(0, 6);

  const handleDownloadCircular = (notice: Notice) => {
    try {
      const html = buildOfficialCircularHtml(notice, siteSettings);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeSlug = notice.id.replace(/[^a-zA-Z0-9-_]/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `Sondhani-SZMC-Notice-${safeSlug || 'circular'}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      onNotify?.(`Official circular "${notice.title}" downloaded.`);
    } catch {
      setPreviewNotice(notice);
      onNotify?.('Opened official circular preview.');
    }
  };

  return (
    <section
      id="notice-board"
      aria-labelledby="notice-board-heading"
      className="py-9 sm:py-12 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] scroll-mt-6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#C81E2B] dark:text-[#F4A5B5]">
            {homepageContent?.noticeEyebrow || 'Official Circulars & Announcements'}
          </p>
          <h2
            id="notice-board-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            {homepageContent?.noticeHeading || 'Notice Board'}
          </h2>
          <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
            <span className="h-[3px] w-11 rounded-full bg-[#DC2323]" />
            <span className="h-[3px] w-3.5 rounded-full bg-[#086A3B]" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {homepageContent?.noticeSubtitle ||
              'Live-synced circulars published by the Sondhani SZMC Executive Desk. Click any title to view or download the printable official circular.'}
          </p>
        </div>

        {/* Structured 4-Column Table: # | Title | Date | File */}
        <div className="rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#131922] border border-[#E5DFD6] dark:border-white/10 shadow-[0_8px_28px_-16px_rgba(24,20,18,0.10)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#761D32] dark:bg-[#1A2433] text-white text-xs font-semibold tracking-wide">
                  <th scope="col" className="py-3.5 pl-5 pr-3 w-16 font-mono">
                    #
                  </th>
                  <th scope="col" className="py-3.5 px-4">
                    Title
                  </th>
                  <th scope="col" className="py-3.5 px-4 w-36 whitespace-nowrap">
                    Date
                  </th>
                  <th scope="col" className="py-3.5 pl-4 pr-5 w-44 text-right whitespace-nowrap">
                    File
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DE] dark:divide-white/10 text-sm">
                {visibleNotices.length > 0 ? (
                  visibleNotices.map((notice, idx) => (
                    <tr
                      key={notice.id}
                      className="hover:bg-[#FAF6F0] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-4 pl-5 pr-3 font-mono text-xs font-semibold text-[#6F6861] dark:text-[#96A2B4] tabular-nums align-middle">
                        {String(idx + 1).padStart(2, '0')}
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <button
                          type="button"
                          onClick={() => setPreviewNotice(notice)}
                          className="text-left group inline-flex flex-col gap-0.5 focus-visible:outline-none focus-visible:underline"
                        >
                          <span className="font-semibold text-[#1A2024] dark:text-[#F4F6FA] group-hover:text-[#C81E2B] dark:group-hover:text-[#F4A5B5] transition-colors leading-snug">
                            {notice.title}
                          </span>
                          <span className="text-xs text-[#65706E] dark:text-[#96A2B4] line-clamp-1">
                            {notice.severity !== 'info' && (
                              <span
                                className={`font-semibold mr-1.5 ${
                                  notice.severity === 'critical'
                                    ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                                    : 'text-[#9A5B13] dark:text-amber-300'
                                }`}
                              >
                                {notice.severity === 'critical' ? 'Critical' : 'Urgent'} ·
                              </span>
                            )}
                            {notice.message}
                          </span>
                        </button>
                      </td>

                      <td className="py-4 px-4 font-mono text-xs text-[#545F5D] dark:text-[#AEB9C8] tabular-nums whitespace-nowrap align-middle">
                        {formatNoticeDate(notice.createdAt)}
                      </td>

                      <td className="py-4 pl-4 pr-5 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewNotice(notice)}
                            aria-label={`Preview ${notice.title}`}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E2DBD0] dark:border-white/15 text-xs font-medium text-[#3B4544] dark:text-[#CFD7E2] hover:bg-[#F3EFE8] dark:hover:bg-white/5 inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 shrink-0" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadCircular(notice)}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2323]"
                          >
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>Download</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-10 px-6 text-center text-sm text-[var(--text-muted)]"
                    >
                      No active official notices right now. New circulars published by Sondhani SZMC Admins appear here automatically.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {activeNotices.length > 6 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="min-h-[42px] px-5 py-2 rounded-xl border border-[#DFD8CE] dark:border-white/15 bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors"
            >
              {showAll
                ? 'Show Recent 6 Circulars'
                : `Show All Active Notices (${activeNotices.length})`}
            </button>
          </div>
        )}
      </div>

      {/* Official Circular Preview Modal */}
      {previewNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-circular-title"
          onClick={() => setPreviewNotice(null)}
        >
          <div
            id="printable-notice-circular"
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewNotice(null)}
              aria-label="Close notice circular"
              className="no-print absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#1F2928] dark:text-[#F4F6FA] hover:bg-[#F4EFE8] dark:hover:bg-[#253042] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 space-y-5">
              {/* Institutional Circular Letterhead */}
              <div className="pb-4 border-b-2 border-[#DC2323] flex flex-col sm:flex-row sm:items-end justify-between gap-2 pr-8">
                <div>
                  <p className="font-editorial text-xl font-bold text-[#761D32] dark:text-[#F4A5B5]">
                    {siteSettings.brandName}
                  </p>
                  <p className="text-xs text-[#616C6A] dark:text-[#96A2B4]">
                    {siteSettings.brandSubtext} · {siteSettings.helplineAddress}
                  </p>
                </div>
                <div className="text-xs font-mono text-[#5B6664] dark:text-[#9AA6B8] tabular-nums sm:text-right">
                  <div>Ref: {previewNotice.id.toUpperCase()}</div>
                  <div>Date: {formatNoticeDate(previewNotice.createdAt)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C81E2B] dark:text-[#F4A5B5]">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>
                    {previewNotice.severity === 'critical'
                      ? 'Critical Official Circular'
                      : previewNotice.severity === 'urgent'
                      ? 'Urgent Unit Notice'
                      : 'Official Unit Circular'}
                  </span>
                </div>
                <h3
                  id="notice-circular-title"
                  className="font-editorial text-2xl font-semibold text-[#182024] dark:text-[#F6F8FB] leading-snug"
                >
                  {previewNotice.title}
                </h3>
              </div>

              <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#161E2B] border border-[#EAE3D9] dark:border-white/10 p-5 text-sm sm:text-[15px] text-[#2B3534] dark:text-[#D1D9E4] leading-[1.8] whitespace-pre-wrap">
                {previewNotice.message}
              </div>

              <div className="text-xs text-[#646E6C] dark:text-[#96A2B4] flex flex-wrap items-center justify-between gap-2 pt-1">
                <span>
                  Issued by <strong className="text-[#1A2024] dark:text-[#F4F6FA]">{previewNotice.createdBy}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  Helpline: {siteSettings.helplinePhone}
                </span>
              </div>

              <div className="no-print flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#ECE6DD] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DFD8CE] dark:border-white/15 text-xs sm:text-sm font-semibold text-[#232D2C] dark:text-[#E6ECF5] hover:bg-[#F5F1EA] dark:hover:bg-white/5 inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCircular(previewNotice)}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download Circular</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
