import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Link2, Play, Share2, X } from 'lucide-react';
import {
  buildCustomWatchShareUrl,
  buildFacebookSharerUrl,
  parseYouTubeUrl,
} from '../../utils/youtubeUtils';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface ShareVideoFacebookModalProps {
  open: boolean;
  onClose: () => void;
  onPreviewVideo: (videoId: string, title: string) => void;
  onNotify?: (msg: string) => void;
}

const FacebookGlyph: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1V11H7.6v3h2.7v8h3.2z" />
  </svg>
);

export const ShareVideoFacebookModal: React.FC<ShareVideoFacebookModalProps> = ({
  open,
  onClose,
  onPreviewVideo,
  onNotify,
}) => {
  const [rawUrl, setRawUrl] = useState('');
  const [title, setTitle] = useState('');
  const [copied, setCopied] = useState(false);

  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const parsed = useMemo(() => parseYouTubeUrl(rawUrl), [rawUrl]);

  const shareUrl = useMemo(() => {
    if (!parsed) return '';
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://sondhani.org';
    return buildCustomWatchShareUrl(origin, parsed.videoId, title.trim());
  }, [parsed, title]);

  const facebookHref = useMemo(() => (shareUrl ? buildFacebookSharerUrl(shareUrl) : ''), [shareUrl]);

  if (!open) return null;

  const handleCopy = () => {
    if (!shareUrl) return;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          setCopied(true);
          onNotify?.('Facebook share link copied! Clicking it redirects to Sondhani.');
          window.setTimeout(() => setCopied(false), 2200);
        })
        .catch(() => onNotify?.('Could not copy link.'));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-fb-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[24px] bg-white dark:bg-[#191118] border border-[#EAECEF] dark:border-white/15 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#F2DFE6] dark:border-white/10 bg-[linear-gradient(135deg,#FFF7F9_0%,#FCECF0_100%)] dark:bg-[linear-gradient(135deg,#24121A_0%,#1B1117_100%)]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1877F2]">
              <Share2 className="w-3.5 h-3.5" />
              <span>Facebook Share Redirect</span>
            </div>
            <h2
              id="share-fb-modal-title"
              className="font-jakarta text-lg font-extrabold text-[#14121B] dark:text-white leading-tight"
            >
              Share Your Video to Facebook
            </h2>
            <p className="text-xs text-[#5B5D69] dark:text-[#BFAEB8]">
              Generate a Sondhani link so anyone who clicks your video on Facebook is redirected back to your website.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-9 h-9 rounded-full bg-white/90 dark:bg-white/10 text-[#5C4550] dark:text-[#EAE0E6] hover:bg-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="share-fb-video-url"
              className="text-xs font-bold text-[#1B1822] dark:text-white flex items-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5 text-[#B91026]" />
              Paste Your YouTube Video Link
            </label>
            <input
              id="share-fb-video-url"
              type="url"
              value={rawUrl}
              onChange={(e) => setRawUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FA] dark:bg-[#120C11] border border-[#E2E4EA] dark:border-white/15 text-xs sm:text-sm text-[#14121B] dark:text-white placeholder:text-[#8E929E] focus:outline-none focus:border-[#B91026]"
            />
            {rawUrl.trim() && !parsed && (
              <p className="text-[11.5px] font-medium text-[#B91026] dark:text-[#FF8DA6]">
                Please enter a valid YouTube link (youtube.com, youtu.be, or YouTube Shorts).
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="share-fb-video-title"
              className="text-xs font-bold text-[#1B1822] dark:text-white"
            >
              Custom Title for Facebook Preview (Optional)
            </label>
            <input
              id="share-fb-video-title"
              type="text"
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., My Blood Donation Experience at SZMC"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F8FA] dark:bg-[#120C11] border border-[#E2E4EA] dark:border-white/15 text-xs sm:text-sm text-[#14121B] dark:text-white placeholder:text-[#8E929E] focus:outline-none focus:border-[#B91026]"
            />
          </div>

          {/* Live Preview & Generated Redirect Link */}
          {parsed ? (
            <div className="space-y-3 pt-1">
              <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/12 bg-[#FAFAFC] dark:bg-[#120C11]">
                <div className="relative aspect-video w-full bg-black">
                  <img
                    src={parsed.thumbnailUrl}
                    alt={title || 'Video preview'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPreviewVideo(parsed.videoId, title.trim() || 'Shared Video');
                    }}
                    className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors cursor-pointer"
                    aria-label="Preview video on Sondhani"
                  >
                    <span className="w-12 h-12 rounded-full bg-[#B91026] text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </button>
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#1877F2]">
                    {typeof window !== 'undefined' ? window.location.host : 'sondhani.org'}
                  </p>
                  <p className="text-sm font-bold text-[#14121B] dark:text-white line-clamp-1">
                    {title.trim() || 'Shared Video — Sondhani Donor Stories'}
                  </p>
                  <p className="text-[11px] font-mono text-[#5B5D69] dark:text-[#BFAEB8] truncate">
                    {shareUrl}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[175px] inline-flex items-center justify-center gap-2 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-xs sm:text-sm px-5 py-2.5 shadow-sm transition-colors"
                >
                  <FacebookGlyph className="w-4 h-4" />
                  <span>Share on Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2D2D8] dark:border-white/15 bg-white dark:bg-white/10 hover:bg-[#FCECEF] dark:hover:bg-white/15 text-[#1B1822] dark:text-white font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#F8F8FA] dark:bg-white/5 border border-dashed border-[#D8DBE3] dark:border-white/15 p-4 text-center text-xs text-[#5B5D69] dark:text-[#BFAEB8]">
              Paste a YouTube link above to preview the Facebook card and generate your Sondhani redirect URL.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
