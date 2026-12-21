import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Printer,
  ShieldCheck,
  QrCode,
  Award,
  Copy,
  Check,
} from 'lucide-react';
import type { Certificate, CertificateTemplateConfig, CertificateThemePreset } from '../../types';
import { DEFAULT_CERTIFICATE_TEMPLATE, mergeCertificateTemplate } from '../../data/defaultSiteContent';
import { SONDHANI_LOGO_URL, SondhaniLogo } from '../common/SondhaniLogo';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

export const CERTIFICATE_THEME_STYLES: Record<
  CertificateThemePreset,
  {
    label: string;
    bg: string;
    text: string;
    muted: string;
    subtleBg: string;
    defaultAccent: string;
  }
> = {
  parchment: {
    label: 'Parchment',
    bg: 'linear-gradient(180deg, #FAF8F5 0%, #F3EDE2 100%)',
    text: '#1A1815',
    muted: '#5C4E44',
    subtleBg: 'rgba(255,255,255,0.72)',
    defaultAccent: '#761D32',
  },
  ivory: {
    label: 'Pure Ivory',
    bg: 'linear-gradient(180deg, #FFFFFF 0%, #F7F7F5 100%)',
    text: '#18181B',
    muted: '#52525B',
    subtleBg: 'rgba(244,244,245,0.85)',
    defaultAccent: '#8F0E22',
  },
  crimson: {
    label: 'Royal Crimson',
    bg: 'linear-gradient(155deg, #FFF7F8 0%, #FBECEF 55%, #F5DDE3 100%)',
    text: '#230D14',
    muted: '#6B3E4B',
    subtleBg: 'rgba(255,255,255,0.8)',
    defaultAccent: '#981026',
  },
  emerald: {
    label: 'Clinical Green',
    bg: 'linear-gradient(180deg, #F6FBF8 0%, #EBF5EF 100%)',
    text: '#12211B',
    muted: '#405B50',
    subtleBg: 'rgba(255,255,255,0.78)',
    defaultAccent: '#1F563D',
  },
  slate: {
    label: 'Executive Slate',
    bg: 'linear-gradient(160deg, #161B22 0%, #0F172A 100%)',
    text: '#F8FAFC',
    muted: '#CBD5E1',
    subtleBg: 'rgba(255,255,255,0.08)',
    defaultAccent: '#D97706',
  },
};

function isSafeDisplayUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.startsWith('//')) return false;
  if (
    trimmed.startsWith('/api/uploads/preview/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface CertificateCanvasProps {
  certificate: Certificate;
  template?: Partial<CertificateTemplateConfig> | null;
  onOpenVerify?: (certId: string) => void;
  id?: string;
  compact?: boolean;
}

export const CertificateCanvas: React.FC<CertificateCanvasProps> = ({
  certificate,
  template: rawTemplate,
  onOpenVerify,
  id,
  compact = false,
}) => {
  const tpl = mergeCertificateTemplate(rawTemplate ?? DEFAULT_CERTIFICATE_TEMPLATE);
  const theme = CERTIFICATE_THEME_STYLES[tpl.themePreset] || CERTIFICATE_THEME_STYLES.parchment;
  const accent = /^#[0-9a-fA-F]{6}$/.test(tpl.accentColor) ? tpl.accentColor : theme.defaultAccent;
  const isUploadedMode = tpl.mode === 'uploaded' && isSafeDisplayUrl(tpl.customBackgroundUrl);
  const effectiveTextColor = isUploadedMode
    ? /^#[0-9a-fA-F]{6}$/.test(tpl.textColor)
      ? tpl.textColor
      : '#1A1815'
    : tpl.themePreset === 'slate' && tpl.textColor === DEFAULT_CERTIFICATE_TEMPLATE.textColor
    ? theme.text
    : /^#[0-9a-fA-F]{6}$/.test(tpl.textColor)
    ? tpl.textColor
    : theme.text;
  const mutedColor = isUploadedMode
    ? tpl.overlayScrim === 'dark'
      ? 'rgba(255,255,255,0.82)'
      : 'rgba(26,24,21,0.72)'
    : theme.muted;

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
  }, [tpl.customLogoUrl]);

  useEffect(() => {
    if (!tpl.showQr || !certificate?.id) {
      setQrDataUrl('');
      return;
    }
    const verifyUrl = `${window.location.origin}/?cert=${encodeURIComponent(certificate.id)}`;
    QRCode.toDataURL(verifyUrl, {
      width: 160,
      margin: 1,
      color: { dark: '#111827', light: '#FFFFFF' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [certificate?.id, tpl.showQr]);

  const logoSrc = isSafeDisplayUrl(tpl.customLogoUrl) && !logoFailed ? tpl.customLogoUrl : '';
  const hasPrimarySigImg = isSafeDisplayUrl(tpl.signatureImageUrl);
  const hasSecondarySigImg = isSafeDisplayUrl(tpl.secondarySignatureImageUrl);
  const hasSealImg = tpl.showSeal && isSafeDisplayUrl(tpl.sealImageUrl);
  const showDualSigners =
    Boolean(tpl.secondarySignerName.trim()) ||
    Boolean(tpl.secondarySignerTitle.trim()) ||
    hasSecondarySigImg;

  const primarySignerLabel =
    tpl.primarySignerName.trim() || certificate.authorizedSigner || 'Dr. M. Rahman / GS';
  const primarySignerRole =
    tpl.primarySignerTitle.trim() || 'President & General Secretary, Sondhani SZMC';

  const borderStyleObj: React.CSSProperties =
    tpl.borderStyle === 'none'
      ? { border: 'none' }
      : tpl.borderStyle === 'solid'
      ? { border: `4px solid ${accent}` }
      : tpl.borderStyle === 'ornate'
      ? {
          border: `3px solid ${accent}`,
          boxShadow: `inset 0 0 0 6px ${
            tpl.themePreset === 'slate' ? '#0F172A' : '#FFFFFF'
          }, inset 0 0 0 8px ${accent}99`,
        }
      : { border: `8px double ${accent}` };

  const fontClass = tpl.fontStyle === 'modern' ? 'font-sans' : 'font-serif';

  const scrimBg =
    tpl.overlayScrim === 'light'
      ? `rgba(255,255,255,${tpl.overlayScrimOpacity / 100})`
      : tpl.overlayScrim === 'dark'
      ? `rgba(15,23,42,${tpl.overlayScrimOpacity / 100})`
      : 'transparent';

  const renderQrBlock = (small = false) =>
    tpl.showQr ? (
      <div className="flex flex-col items-center justify-center text-center">
        <button
          type="button"
          onClick={() => onOpenVerify?.(certificate.id)}
          className={`${small ? 'p-1.5 rounded-lg' : 'p-2 rounded-xl'} bg-white cursor-pointer hover:scale-105 transition-transform`}
          style={{ border: `1px solid ${accent}4D` }}
          title="Scan or click to verify online"
        >
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR Verification for ${certificate.id}`}
              className={small ? 'w-11 h-11 rounded-sm' : 'w-16 h-16 rounded'}
            />
          ) : (
            <div
              className={`${
                small ? 'w-11 h-11' : 'w-16 h-16'
              } bg-neutral-900 text-white rounded-md p-1 flex flex-col items-center justify-center`}
            >
              <QrCode className={small ? 'w-7 h-7 text-white' : 'w-10 h-10 text-white'} />
            </div>
          )}
        </button>
        <span
          className={`${small ? 'text-[8px]' : 'text-[9px]'} font-mono font-bold mt-1`}
          style={{ color: isUploadedMode && tpl.overlayScrim === 'dark' ? '#FFFFFF' : accent }}
        >
          Scan QR to Verify
        </span>
      </div>
    ) : null;

  const renderSignatureCell = (
    name: string,
    title: string,
    sigUrl: string,
    hasImg: boolean,
    align: 'left' | 'right' | 'center'
  ) => {
    const alignClass =
      align === 'left' ? 'text-left items-start' : align === 'center' ? 'text-center items-center' : 'text-right items-end';
    return (
      <div className={`flex flex-col ${alignClass} gap-0.5`}>
        {hasImg ? (
          <img
            src={sigUrl}
            alt={`Signature of ${name || title}`}
            className={`${compact ? 'h-8' : 'h-10 sm:h-12'} w-auto max-w-[140px] object-contain ${
              tpl.themePreset === 'slate' || (isUploadedMode && tpl.overlayScrim === 'dark')
                ? 'brightness-0 invert'
                : ''
            }`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={`${fontClass} italic font-bold ${
              compact ? 'text-xs' : 'text-sm sm:text-base'
            } tracking-wide`}
            style={{ color: effectiveTextColor }}
          >
            {name}
          </div>
        )}
        <div
          className={compact ? 'w-24 h-px' : 'w-32 h-[1.5px]'}
          style={{ backgroundColor: `${effectiveTextColor}55` }}
        />
        {hasImg && name && (
          <p
            className={`${compact ? 'text-[9px]' : 'text-[10px]'} font-bold`}
            style={{ color: effectiveTextColor }}
          >
            {name}
          </p>
        )}
        {title && (
          <p
            className={`${compact ? 'text-[8px]' : 'text-[9px]'} leading-tight max-w-[180px]`}
            style={{ color: mutedColor }}
          >
            {title}
          </p>
        )}
      </div>
    );
  };

  // =========================================================================
  // MODE A: UPLOADED CUSTOM CERTIFICATE IMAGE (FULL-BLEED WITH OVERLAY FIELDS)
  // =========================================================================
  if (isUploadedMode) {
    return (
      <div
        id={id}
        className={`relative w-full aspect-[1.414/1] rounded-2xl overflow-hidden shadow-lg select-none bg-white ${fontClass}`}
        style={{
          color: effectiveTextColor,
          ...borderStyleObj,
        }}
      >
        <img
          src={tpl.customBackgroundUrl}
          alt="Custom certificate template background"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full pointer-events-none ${
            tpl.backgroundFit === 'contain' ? 'object-contain' : 'object-cover'
          }`}
          style={{ opacity: tpl.backgroundOpacity / 100 }}
        />

        {tpl.overlayScrim !== 'none' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: scrimBg }}
          />
        )}

        {/* Optional Logo & Header at top */}
        {(tpl.showLogo || tpl.showOrgHeader || tpl.showCertificateTitle) && (
          <div className="absolute inset-x-0 top-[7%] flex flex-col items-center text-center px-6 sm:px-10 gap-1 pointer-events-none">
            {tpl.showLogo && (
              logoSrc ? (
                <img
                  src={logoSrc}
                  alt="Organization logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className={`${compact ? 'w-9 h-9' : 'w-12 h-12 sm:w-14 sm:h-14'} rounded-full object-contain bg-white/90 p-0.5 shadow-sm`}
                />
              ) : (
                <SondhaniLogo
                  className={compact ? 'w-9 h-9 shadow-sm' : 'w-12 h-12 sm:w-14 sm:h-14 shadow-sm'}
                  rounded="rounded-full"
                />
              )
            )}
            {tpl.showOrgHeader && (
              <>
                <h2
                  className={`${compact ? 'text-xs' : 'text-base sm:text-xl'} font-black tracking-widest uppercase`}
                  style={{ color: accent }}
                >
                  {tpl.orgTitle}
                </h2>
                {tpl.orgSubtitle && (
                  <p
                    className={`${compact ? 'text-[8px]' : 'text-[10px] sm:text-xs'} font-semibold tracking-wider uppercase`}
                    style={{ color: mutedColor }}
                  >
                    {tpl.orgSubtitle}
                  </p>
                )}
              </>
            )}
            {tpl.showCertificateTitle && (
              <h3
                className={`${compact ? 'text-sm' : 'text-xl sm:text-3xl'} font-extrabold tracking-wider uppercase mt-0.5`}
                style={{ color: effectiveTextColor }}
              >
                {tpl.certificateTitle}
              </h3>
            )}
          </div>
        )}

        {/* Dynamic Donor Name Slot */}
        <div
          className="absolute inset-x-0 flex flex-col items-center text-center px-6 -translate-y-1/2 pointer-events-none"
          style={{ top: `${tpl.nameYPercent}%` }}
        >
          {tpl.showCertificateTitle && tpl.presentedText && (
            <p
              className={`${compact ? 'text-[9px]' : 'text-xs sm:text-sm'} italic mb-0.5`}
              style={{ color: mutedColor }}
            >
              {tpl.presentedText}
            </p>
          )}
          <div
            className={`${compact ? 'text-lg px-4 pb-1' : 'text-2xl sm:text-4xl px-8 pb-1.5'} font-black tracking-wide border-b-2`}
            style={{ color: accent, borderColor: `${accent}66` }}
          >
            {certificate.donorName}
          </div>
        </div>

        {/* Dynamic Details & Achievement Slot */}
        {(tpl.showBodyText || tpl.showAchievementBadge) && (
          <div
            className="absolute inset-x-0 flex flex-col items-center text-center px-6 sm:px-14 -translate-y-1/2 gap-1.5 pointer-events-none"
            style={{ top: `${tpl.detailsYPercent}%` }}
          >
            {tpl.showBodyText && (
              <p
                className={`${compact ? 'text-[9px] leading-snug' : 'text-xs sm:text-sm leading-relaxed'} max-w-xl`}
                style={{ color: effectiveTextColor }}
              >
                {tpl.bodyPrefix}{' '}
                <strong style={{ color: accent }}>
                  {certificate.verifiedDonationCount} Verified Voluntary Blood{' '}
                  {certificate.verifiedDonationCount === 1 ? 'Donation' : 'Donations'}
                </strong>
                {tpl.bodySuffix ? ` ${tpl.bodySuffix}` : ''}
              </p>
            )}
            {tpl.showAchievementBadge && (
              <div
                className={`${compact ? 'px-3 py-0.5 text-[9px]' : 'px-5 py-1.5 text-xs sm:text-sm'} rounded-md text-white font-bold tracking-widest uppercase`}
                style={{ backgroundColor: accent }}
              >
                {certificate.achievementName}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Footer: Meta + QR + Seal + Signatures */}
        {(tpl.showIssueMeta || tpl.showQr || tpl.showSignatures || hasSealImg) && (
          <div
            className="absolute inset-x-0 px-[6%] -translate-y-1/2 grid grid-cols-3 items-end gap-2"
            style={{ top: `${tpl.footerYPercent}%` }}
          >
            <div
              className={`${compact ? 'text-[8px]' : 'text-[10px] sm:text-xs'} font-mono space-y-0.5 text-left pointer-events-none`}
              style={{ color: mutedColor }}
            >
              {tpl.showIssueMeta && (
                <>
                  <p className="tabular-nums">
                    <strong>Date:</strong> {certificate.issueDate}
                  </p>
                  <p className="tabular-nums truncate">
                    <strong>ID:</strong> {certificate.id}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-end justify-center gap-3">
              {renderQrBlock(compact)}
              {hasSealImg && (
                <img
                  src={tpl.sealImageUrl}
                  alt="Official seal"
                  referrerPolicy="no-referrer"
                  className={`${compact ? 'w-11 h-11' : 'w-16 h-16 sm:w-20 sm:h-20'} object-contain pointer-events-none`}
                />
              )}
            </div>

            <div className="flex flex-col items-end gap-1 pointer-events-none">
              {tpl.showSignatures &&
                (showDualSigners ? (
                  <div className="flex items-end gap-3">
                    {renderSignatureCell(
                      tpl.secondarySignerName,
                      tpl.secondarySignerTitle,
                      tpl.secondarySignatureImageUrl,
                      hasSecondarySigImg,
                      'center'
                    )}
                    {renderSignatureCell(
                      primarySignerLabel,
                      primarySignerRole,
                      tpl.signatureImageUrl,
                      hasPrimarySigImg,
                      'center'
                    )}
                  </div>
                ) : (
                  renderSignatureCell(
                    primarySignerLabel,
                    primarySignerRole,
                    tpl.signatureImageUrl,
                    hasPrimarySigImg,
                    'right'
                  )
                ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MODE B: BUILT-IN STYLED TEMPLATE (CUSTOMIZABLE THEME, BORDERS, UPLOADS)
  // =========================================================================
  return (
    <div
      id={id}
      className={`relative rounded-2xl shadow-lg overflow-hidden select-none ${fontClass} ${
        compact ? 'p-5 sm:p-7' : 'p-6 sm:p-12'
      }`}
      style={{
        background: theme.bg,
        color: effectiveTextColor,
        ...borderStyleObj,
      }}
    >
      {/* Optional Uploaded Background Texture */}
      {isSafeDisplayUrl(tpl.customBackgroundUrl) && (
        <img
          src={tpl.customBackgroundUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full pointer-events-none ${
            tpl.backgroundFit === 'contain' ? 'object-contain' : 'object-cover'
          }`}
          style={{ opacity: Math.min(0.45, tpl.backgroundOpacity / 100) }}
        />
      )}

      {/* Corner Ornaments */}
      {tpl.showCornerOrnaments && (
        <>
          <div
            className="absolute top-2.5 left-2.5 w-10 h-10 sm:w-12 sm:h-12 border-t-2 border-l-2 pointer-events-none"
            style={{ borderColor: accent }}
          />
          <div
            className="absolute top-2.5 right-2.5 w-10 h-10 sm:w-12 sm:h-12 border-t-2 border-r-2 pointer-events-none"
            style={{ borderColor: accent }}
          />
          <div
            className="absolute bottom-2.5 left-2.5 w-10 h-10 sm:w-12 sm:h-12 border-b-2 border-l-2 pointer-events-none"
            style={{ borderColor: accent }}
          />
          <div
            className="absolute bottom-2.5 right-2.5 w-10 h-10 sm:w-12 sm:h-12 border-b-2 border-r-2 pointer-events-none"
            style={{ borderColor: accent }}
          />
        </>
      )}

      {/* Center Watermark */}
      {tpl.showWatermark && tpl.watermarkOpacity > 0 && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: tpl.watermarkOpacity / 100 }}
        >
          <img
            src={logoSrc || SONDHANI_LOGO_URL}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className={`${compact ? 'w-52 h-52' : 'w-72 sm:w-80 h-72 sm:h-80'} object-contain ${
              tpl.themePreset === 'slate' ? 'brightness-0 invert' : 'mix-blend-multiply'
            }`}
          />
        </div>
      )}

      <div className={`relative text-center ${compact ? 'space-y-3' : 'space-y-4 sm:space-y-6'}`}>
        {/* Organization Logo + Header */}
        {(tpl.showLogo || tpl.showOrgHeader) && (
          <div className="space-y-1">
            {tpl.showLogo && (
              <div className="flex items-center justify-center gap-2 mb-2">
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={tpl.orgTitle || 'Organization logo'}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className={`${compact ? 'w-12 h-12' : 'w-16 h-16'} rounded-full object-contain bg-white p-1 border shadow-sm`}
                    style={{ borderColor: `${accent}40` }}
                  />
                ) : (
                  <SondhaniLogo
                    className={`${compact ? 'w-12 h-12' : 'w-16 h-16'} shadow-sm`}
                    rounded="rounded-full"
                  />
                )}
              </div>
            )}
            {tpl.showOrgHeader && (
              <>
                <h2
                  className={`${compact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'} font-black tracking-widest uppercase`}
                  style={{ color: accent }}
                >
                  {tpl.orgTitle}
                </h2>
                <p
                  className={`${compact ? 'text-[10px]' : 'text-xs sm:text-sm'} font-semibold tracking-wider uppercase`}
                  style={{ color: mutedColor }}
                >
                  {tpl.orgSubtitle}
                </p>
                <div className="w-24 h-0.5 mx-auto my-2" style={{ backgroundColor: accent }} />
              </>
            )}
          </div>
        )}

        {/* Heading */}
        {tpl.showCertificateTitle && (
          <div>
            <h3
              className={`${compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl'} font-extrabold tracking-wider uppercase`}
              style={{ color: effectiveTextColor }}
            >
              {tpl.certificateTitle}
            </h3>
            {tpl.presentedText && (
              <p
                className={`${compact ? 'text-xs' : 'text-xs sm:text-sm'} italic mt-1`}
                style={{ color: mutedColor }}
              >
                {tpl.presentedText}
              </p>
            )}
          </div>
        )}

        {/* Donor Name */}
        <div className={compact ? 'py-1' : 'py-2'}>
          <div
            className={`${
              compact ? 'text-xl sm:text-2xl px-6 pb-1.5' : 'text-2xl sm:text-4xl px-8 pb-2'
            } font-black tracking-wide border-b-2 inline-block`}
            style={{ color: accent, borderColor: `${accent}66` }}
          >
            {certificate.donorName}
          </div>
        </div>

        {/* Appreciation Body */}
        {tpl.showBodyText && (
          <div
            className={`max-w-xl mx-auto ${
              compact ? 'text-[11px]' : 'text-xs sm:text-sm'
            } leading-relaxed`}
            style={{ color: effectiveTextColor }}
          >
            {tpl.bodyPrefix}
            <br />
            <strong
              className={`font-bold ${compact ? 'text-xs' : 'text-base'}`}
              style={{ color: accent }}
            >
              {certificate.verifiedDonationCount} VERIFIED VOLUNTARY BLOOD{' '}
              {certificate.verifiedDonationCount === 1 ? 'DONATION' : 'DONATIONS'}
            </strong>
            {tpl.bodySuffix ? (
              <>
                <br />
                {tpl.bodySuffix}
              </>
            ) : null}
          </div>
        )}

        {/* Milestone Badge */}
        {tpl.showAchievementBadge && (
          <div
            className={`inline-block ${
              compact ? 'px-4 py-1 text-xs' : 'px-6 py-2 text-sm sm:text-base'
            } rounded-lg text-white font-bold tracking-widest uppercase`}
            style={{ backgroundColor: accent }}
          >
            {certificate.achievementName}
          </div>
        )}

        {/* Footer: Meta, QR / Seal, Signatures */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-4 ${
            compact ? 'pt-4' : 'pt-6 sm:pt-10'
          } border-t items-end text-left`}
          style={{ borderColor: `${accent}33` }}
        >
          <div
            className={`space-y-1 ${compact ? 'text-[10px]' : 'text-xs'} font-mono`}
            style={{ color: mutedColor }}
          >
            {tpl.showIssueMeta && (
              <>
                <p className="tabular-nums">
                  <strong>Issue Date:</strong> {certificate.issueDate}
                </p>
                <p className="tabular-nums">
                  <strong>Certificate ID:</strong> {certificate.id}
                </p>
                <p className="text-[10px] opacity-80">Status: Verified Official Record</p>
              </>
            )}
          </div>

          <div className="flex items-end justify-center gap-3">
            {renderQrBlock(compact)}
            {hasSealImg && (
              <img
                src={tpl.sealImageUrl}
                alt="Official seal"
                referrerPolicy="no-referrer"
                className={`${compact ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'} object-contain`}
              />
            )}
          </div>

          <div className="flex flex-col items-end gap-3">
            {tpl.showSignatures && (
              <>
                {showDualSigners ? (
                  <div className="grid grid-cols-2 gap-3 w-full">
                    {renderSignatureCell(
                      tpl.secondarySignerName,
                      tpl.secondarySignerTitle,
                      tpl.secondarySignatureImageUrl,
                      hasSecondarySigImg,
                      'center'
                    )}
                    {renderSignatureCell(
                      primarySignerLabel,
                      primarySignerRole,
                      tpl.signatureImageUrl,
                      hasPrimarySigImg,
                      'center'
                    )}
                  </div>
                ) : (
                  renderSignatureCell(
                    primarySignerLabel,
                    primarySignerRole,
                    tpl.signatureImageUrl,
                    hasPrimarySigImg,
                    'right'
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface CertificateViewProps {
  certificate: Certificate | null;
  template?: Partial<CertificateTemplateConfig> | null;
  onClose: () => void;
  onOpenVerify: (certId: string) => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  certificate,
  template,
  onClose,
  onOpenVerify,
}) => {
  useModalScrollLock(Boolean(certificate));

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const tpl = mergeCertificateTemplate(template);

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    const url = `${window.location.origin}/?cert=${encodeURIComponent(certificate.id)}`;
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate ${certificate.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-4xl my-auto overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,rgba(255,255,255,0.9),rgba(255,244,247,0.78))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.9),rgba(14,18,24,0.84))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/95 dark:border-white/15 p-5 sm:p-8 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.34),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] space-y-6 animate-scale-up">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        {/* Top Control Bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/80 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(185,28,44,0.45)]">
              <Award className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-bold text-[#171E26] dark:text-white tabular-nums">
              {certificate.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="btn-tactile min-h-[38px] px-4 py-1.5 rounded-full bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] text-[#171E26] dark:text-[#F4F2ED] text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="btn-tactile min-h-[38px] px-4 py-1.5 rounded-full bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.9)] text-[#171E26] dark:text-[#F4F2ED] text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1F563D]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenVerify(certificate.id)}
              className="btn-tactile min-h-[38px] px-4 py-1.5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#981026] hover:from-[#F23850] hover:to-[#A8132B] text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_10px_22px_-6px_rgba(185,28,44,0.5),inset_0_1px_1px_rgba(255,255,255,0.35)] transition-all whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verify Online</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="btn-tactile w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
              aria-label="Close certificate"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PRINTABLE CERTIFICATE CANVAS */}
        <CertificateCanvas
          id="printable-certificate"
          certificate={certificate}
          template={tpl}
          onOpenVerify={onOpenVerify}
        />

        {tpl.footerNote && (
          <p className="relative text-xs text-center text-[#4B5563] dark:text-[#9BA6A3] font-medium">
            {tpl.footerNote}
          </p>
        )}
      </div>
    </div>
  );
};
