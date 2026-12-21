import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  RotateCcw,
  Save,
  Send,
  Share2,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import type { CommunityPostType, Donor, PostVisibility } from '../../types';
import {
  buildInitialPhotocardData,
  buildPhotocardFileName,
  canvasToPngFile,
  downloadCanvasAsPng,
  renderDonorPhotocard,
  type DonorPhotocardData,
} from '../../utils/donorPhotocard';
import { uploadMediaFile } from '../../utils/uploadImage';
import { Button, Card } from '../ui';

interface DonorPhotocardStudioProps {
  donor: Donor;
  accessToken?: string | null;
  onUpdateProfile?: (updates: Partial<Donor>) => Promise<{ ok: boolean; error?: string }>;
  onCreatePost?: (payload: {
    postType: CommunityPostType;
    content: string;
    imageUrl?: string;
    visibility: PostVisibility;
  }) => Promise<boolean>;
  onNotify?: (message: string) => void;
}

export const DonorPhotocardStudio: React.FC<DonorPhotocardStudioProps> = ({
  donor,
  accessToken,
  onUpdateProfile,
  onCreatePost,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cardData, setCardData] = useState<DonorPhotocardData>(() =>
    buildInitialPhotocardData(donor)
  );
  const [customPhotoFile, setCustomPhotoFile] = useState<File | null>(null);
  const [customPhotoDataUrl, setCustomPhotoDataUrl] = useState<string>('');
  const [isRendering, setIsRendering] = useState(true);
  const [taintedFallback, setTaintedFallback] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isPostingCommunity, setIsPostingCommunity] = useState(false);
  const [isSavingBio, setIsSavingBio] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [showCustomize, setShowCustomize] = useState(true);

  const notify = useCallback(
    (msg: string) => {
      setStatusFeedback(msg);
      onNotify?.(msg);
    },
    [onNotify]
  );

  useEffect(() => {
    if (!statusFeedback) return;
    const t = window.setTimeout(() => setStatusFeedback(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusFeedback]);

  // Keep synced when live donor metrics/availability change from dashboard actions
  useEffect(() => {
    setCardData((prev) => ({
      ...prev,
      donationCount: Math.max(0, Number(donor.donationCount) || 0),
      bloodGroup: donor.bloodGroup,
      availabilityStatus: donor.availabilityStatus,
      isVerified: Boolean(donor.isVerifiedDonor),
      lastDonationLabel: buildInitialPhotocardData(donor).lastDonationLabel,
      portraitUrl: customPhotoDataUrl || donor.avatarUrl || '',
    }));
  }, [
    donor.id,
    donor.donationCount,
    donor.bloodGroup,
    donor.availabilityStatus,
    donor.isVerifiedDonor,
    donor.lastDonationDate,
    donor.avatarUrl,
    customPhotoDataUrl,
  ]);

  const effectiveData = useMemo<DonorPhotocardData>(
    () => ({
      ...cardData,
      portraitUrl: customPhotoDataUrl || cardData.portraitUrl,
    }),
    [cardData, customPhotoDataUrl]
  );

  // Re-render 1080x1080 canvas whenever card content changes
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsRendering(true);

    const timer = window.setTimeout(() => {
      renderDonorPhotocard(canvas, effectiveData)
        .then(({ taintedPortraitFallback }) => {
          if (cancelled) return;
          setTaintedFallback(taintedPortraitFallback && !customPhotoDataUrl);
          setIsRendering(false);
        })
        .catch(() => {
          if (!cancelled) setIsRendering(false);
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [effectiveData, customPhotoDataUrl]);

  const handlePhotoFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('Please choose a JPG, PNG, or WebP photo.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      notify('Portrait photo must be 6 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (dataUrl) {
        setCustomPhotoFile(file);
        setCustomPhotoDataUrl(dataUrl);
        notify('Portrait updated on your photocard. Click Download or Save to Profile.');
      }
    };
    reader.onerror = () => notify('Unable to read the selected photo.');
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const fileName = buildPhotocardFileName(effectiveData.fullName, effectiveData.bloodGroup);
      downloadCanvasAsPng(canvas, fileName);
      notify('Photocard downloaded (1080×1080 PNG).');
    } catch {
      notify('Could not export image. Try uploading your portrait photo from your device.');
    }
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fileName = buildPhotocardFileName(effectiveData.fullName, effectiveData.bloodGroup);
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?tab=profile&donor=${encodeURIComponent(donor.id)}`
        : '';

    try {
      const file = await canvasToPngFile(canvas, fileName);
      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: `${effectiveData.fullName} — Sondhani SZMC Blood Donor`,
          text: `${effectiveData.bloodGroup} blood donor at Sondhani SZMC (${effectiveData.donationCount}+ donations). Together for Life!`,
          files: [file],
        });
        notify('Shared your Sondhani photocard!');
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Profile link copied! Download the PNG to post on Facebook or Instagram.');
    } catch {
      notify('Click Download PNG to save and upload your photocard to social media.');
    }
  };

  const handleSavePhotoToProfile = async () => {
    if (!customPhotoFile || !onUpdateProfile) return;
    setIsUploadingAvatar(true);
    try {
      const uploaded = await uploadMediaFile(customPhotoFile, 'avatar', accessToken);
      const res = await onUpdateProfile({ avatarUrl: uploaded.url });
      if (!res.ok) {
        notify(res.error || 'Could not save portrait to your profile.');
        return;
      }
      setCustomPhotoFile(null);
      notify('Portrait saved as your Sondhani profile photo!');
    } catch (err: any) {
      notify(err?.message || 'Unable to upload portrait photo.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handlePostToCommunity = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !onCreatePost) return;
    setIsPostingCommunity(true);
    try {
      const fileName = buildPhotocardFileName(effectiveData.fullName, effectiveData.bloodGroup);
      const pngFile = await canvasToPngFile(canvas, fileName);
      const uploaded = await uploadMediaFile(pngFile, 'community', accessToken);
      const ok = await onCreatePost({
        postType: 'story',
        content: `Proud to be a ${effectiveData.bloodGroup} voluntary blood donor with Sondhani SZMC (${effectiveData.donationCount}${effectiveData.showPlusSuffix && effectiveData.donationCount > 0 ? '+' : ''} donations). Together for Life!`,
        imageUrl: uploaded.url,
        visibility: 'community',
      });
      if (ok) {
        notify('Your photocard is now live in the Sondhani Community feed!');
      }
    } catch (err: any) {
      notify(err?.message || 'Unable to post photocard right now.');
    } finally {
      setIsPostingCommunity(false);
    }
  };

  const handleSaveBioToProfile = async () => {
    if (!onUpdateProfile) return;
    setIsSavingBio(true);
    try {
      const res = await onUpdateProfile({ bio: cardData.bio.trim() });
      if (res.ok) {
        notify('Bio updated on your donor profile.');
      } else {
        notify(res.error || 'Could not update bio.');
      }
    } finally {
      setIsSavingBio(false);
    }
  };

  const handleReset = () => {
    setCustomPhotoFile(null);
    setCustomPhotoDataUrl('');
    setCardData(buildInitialPhotocardData(donor));
    notify('Photocard reset to your profile details.');
  };

  const inputClassName =
    'w-full rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors';

  return (
    <section id="donor-photocard" className="scroll-mt-24">
      <Card padding="lg" className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="space-y-1">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] tracking-tight">
              Social Media Shareable Photocard
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              1080×1080 high-resolution PNG · Ready to download and upload to Facebook, Instagram, or WhatsApp
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]/40 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showCustomize ? 'Hide Editor' : 'Customize Card'}</span>
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {statusFeedback && (
          <div
            role="status"
            className="rounded-[var(--radius-md)] bg-[var(--status-success-bg)] border border-[var(--status-success-border)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-success-text)] flex items-center gap-2"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusFeedback}</span>
          </div>
        )}

        {/* Main 2-column layout */}
        <div
          className={`grid grid-cols-1 ${
            showCustomize ? 'lg:grid-cols-12' : 'lg:grid-cols-1 max-w-2xl mx-auto'
          } gap-6 items-start`}
        >
          {/* Photocard Preview */}
          <div className={showCustomize ? 'lg:col-span-7 space-y-3' : 'space-y-3'}>
            <div className="relative w-full aspect-square rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-md)] bg-[#F7DCE7]">
              <canvas
                ref={canvasRef}
                width={1080}
                height={1080}
                aria-label={`${effectiveData.fullName} Sondhani shareable donor photocard`}
                className="block w-full h-full object-contain"
              />
              {isRendering && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/35 backdrop-blur-[1px]">
                  <span className="px-3.5 py-1.5 rounded-full bg-white/90 text-[#761D32] text-xs font-semibold shadow-sm">
                    Rendering card…
                  </span>
                </div>
              )}
            </div>

            {taintedFallback && (
              <p className="text-[11px] text-[var(--status-warning-text)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-[var(--radius-md)] px-3 py-2">
                Your current profile picture is hosted on an external link that blocks direct image export. Click <strong>Upload Photo</strong> to add your portrait from your device.
              </p>
            )}

            {/* Quick Action Bar right under card */}
            <div className={`grid grid-cols-2 ${onCreatePost ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-2.5`}>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownload}
                className="w-full justify-center"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="w-full justify-center"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Photo</span>
              </Button>

              {onCreatePost && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handlePostToCommunity}
                  disabled={isPostingCommunity}
                  className="w-full justify-center"
                >
                  <Send className="w-4 h-4" />
                  <span>{isPostingCommunity ? 'Posting…' : 'Post Feed'}</span>
                </Button>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={handleShare}
                className={`w-full justify-center ${onCreatePost ? '' : 'col-span-2 sm:col-span-1'}`}
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoFileSelect}
              className="hidden"
            />
          </div>

          {/* Customize Panel */}
          {showCustomize && (
            <div className="lg:col-span-5 space-y-4">
              {customPhotoFile && onUpdateProfile && (
                <div className="rounded-[var(--radius-md)] bg-[var(--accent-primary-soft)] border border-[var(--accent-primary)]/20 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] min-w-0">
                    <Camera className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    <span className="truncate font-medium">New portrait loaded</span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSavePhotoToProfile}
                    disabled={isUploadingAvatar}
                    className="shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isUploadingAvatar ? 'Saving…' : 'Save Avatar'}</span>
                  </Button>
                </div>
              )}

              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="photocard-name"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Display Name
                  </label>
                  <input
                    id="photocard-name"
                    type="text"
                    maxLength={44}
                    value={cardData.fullName}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className={inputClassName}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="photocard-batch"
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      Year / Batch
                    </label>
                    <input
                      id="photocard-batch"
                      type="text"
                      maxLength={28}
                      value={cardData.batchLabel}
                      onChange={(e) =>
                        setCardData((prev) => ({ ...prev, batchLabel: e.target.value }))
                      }
                      placeholder="e.g. 2nd Year, SZMC"
                      className={inputClassName}
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="photocard-status"
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      Status Badge
                    </label>
                    <input
                      id="photocard-status"
                      type="text"
                      maxLength={22}
                      value={cardData.statusLabel}
                      onChange={(e) =>
                        setCardData((prev) => ({ ...prev, statusLabel: e.target.value }))
                      }
                      placeholder="Active Donor"
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="photocard-quote"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Quote (up to 2 lines)
                  </label>
                  <textarea
                    id="photocard-quote"
                    rows={2}
                    maxLength={60}
                    value={cardData.quote}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, quote: e.target.value }))
                    }
                    className={`${inputClassName} resize-none`}
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="photocard-bio"
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      About Me
                    </label>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                      {cardData.bio.length}/220
                    </span>
                  </div>
                  <textarea
                    id="photocard-bio"
                    rows={4}
                    maxLength={220}
                    value={cardData.bio}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    className={`${inputClassName} resize-none leading-relaxed`}
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="photocard-location"
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Unit Location Tag
                  </label>
                  <input
                    id="photocard-location"
                    type="text"
                    maxLength={36}
                    value={cardData.unitLocation}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, unitLocation: e.target.value }))
                    }
                    className={inputClassName}
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={cardData.showPlusSuffix}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, showPlusSuffix: e.target.checked }))
                    }
                    className="rounded border-[var(--border-strong)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                  />
                  <span>Show &ldquo;+&rdquo; next to donation &amp; lives saved counts</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReset}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </Button>

                {onUpdateProfile && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSaveBioToProfile}
                    disabled={isSavingBio}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingBio ? 'Saving…' : 'Save Bio to Profile'}</span>
                  </Button>
                )}
              </div>

              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                Donation count ({donor.donationCount}), blood group ({donor.bloodGroup}), milestone badges (1+, 5+, 10+, 20+), and last donation date update automatically from your verified Sondhani record.
              </p>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
};
