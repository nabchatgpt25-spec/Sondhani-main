import szmcBuildingClean from '../assets/images/footer_szmc_building_clean.png';
import type { AvailabilityStatus, Donor } from '../types';

export const PHOTOCARD_SIZE = 1080;

export interface DonorPhotocardData {
  fullName: string;
  bloodGroup: string;
  batchLabel: string;
  statusLabel: string;
  availabilityStatus: AvailabilityStatus;
  quote: string;
  bio: string;
  unitLocation: string;
  donationCount: number;
  lastDonationLabel: string;
  portraitUrl: string;
  showPlusSuffix: boolean;
  isVerified: boolean;
}

export function formatPhotocardDate(raw?: string): string {
  if (!raw || !raw.trim()) return 'First Soon';
  const trimmed = raw.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const monthIdx = Number(m) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${months[monthIdx]} ${Number(d)}, ${y}`;
    }
  }
  return trimmed.slice(0, 14);
}

export function buildDefaultBatchLabel(donor: Donor): string {
  const batch = donor.batch?.trim();
  if (!batch) return 'SZMC Unit';
  if (/szmc/i.test(batch)) return batch;
  return `${batch}, SZMC`;
}

export function getPhotocardStatusLabel(status: AvailabilityStatus): string {
  if (status === 'available') return 'Active Donor';
  if (status === 'ineligible') return 'In Recovery';
  return 'Inactive';
}

export function buildDefaultPhotocardBio(donor: Donor): string {
  const existing = donor.bio?.trim();
  if (existing && existing.length >= 20) return existing;
  const batchPart = donor.batch?.trim() ? ` (${donor.batch.trim()})` : '';
  return `I am ${donor.fullName}, a ${donor.bloodGroup} donor${batchPart} at Shaheed Ziaur Rahman Medical College (SZMC), Bogura. I believe in voluntary blood donation and am proud to be part of Sondhani's humanitarian mission.`;
}

export function buildInitialPhotocardData(donor: Donor): DonorPhotocardData {
  return {
    fullName: donor.fullName,
    bloodGroup: donor.bloodGroup,
    batchLabel: buildDefaultBatchLabel(donor),
    statusLabel: getPhotocardStatusLabel(donor.availabilityStatus),
    availabilityStatus: donor.availabilityStatus,
    quote: 'I Donate Blood.\nI Save Lives.',
    bio: buildDefaultPhotocardBio(donor),
    unitLocation: 'Sondhani SZMC Unit, Bogura',
    donationCount: Math.max(0, Number(donor.donationCount) || 0),
    lastDonationLabel: formatPhotocardDate(donor.lastDonationDate),
    portraitUrl: donor.avatarUrl || '',
    showPlusSuffix: true,
    isVerified: Boolean(donor.isVerifiedDonor),
  };
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(dr|prof|md|mr|mrs|ms)\.?/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function loadImageSafe(src: string, useAnonymousCors = true): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (useAnonymousCors && !src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    const timer = window.setTimeout(() => resolve(null), 5500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawDropletPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  const topY = cy - ry;
  const bottomY = cy + ry * 0.94;
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.bezierCurveTo(
    cx + rx * 0.16, topY + ry * 0.42,
    cx + rx * 1.18, cy - ry * 0.08,
    cx + rx * 0.98, cy + ry * 0.36
  );
  ctx.bezierCurveTo(
    cx + rx * 0.85, bottomY - ry * 0.06,
    cx + rx * 0.36, bottomY,
    cx, bottomY
  );
  ctx.bezierCurveTo(
    cx - rx * 0.36, bottomY,
    cx - rx * 0.85, bottomY - ry * 0.06,
    cx - rx * 0.98, cy + ry * 0.36
  );
  ctx.bezierCurveTo(
    cx - rx * 1.18, cy - ry * 0.08,
    cx - rx * 0.16, topY + ry * 0.42,
    cx, topY
  );
  ctx.closePath();
}

function drawHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.78);
  ctx.bezierCurveTo(cx - s * 1.12, cy + s * 0.14, cx - s * 1.14, cy - s * 0.72, cx - s * 0.46, cy - s * 0.76);
  ctx.bezierCurveTo(cx - s * 0.16, cy - s * 0.78, cx, cy - s * 0.54, cx, cy - s * 0.36);
  ctx.bezierCurveTo(cx, cy - s * 0.54, cx + s * 0.16, cy - s * 0.78, cx + s * 0.46, cy - s * 0.76);
  ctx.bezierCurveTo(cx + s * 1.14, cy - s * 0.72, cx + s * 1.12, cy + s * 0.14, cx, cy + s * 0.78);
  ctx.closePath();
}

function drawPulseLine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  strokeStyle: string,
  lineWidth: number
) {
  const hw = width / 2;
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy);
  ctx.lineTo(cx - hw * 0.48, cy);
  ctx.lineTo(cx - hw * 0.30, cy - width * 0.16);
  ctx.lineTo(cx - hw * 0.12, cy + width * 0.12);
  ctx.lineTo(cx + hw * 0.04, cy - width * 0.32);
  ctx.lineTo(cx + hw * 0.22, cy + width * 0.24);
  ctx.lineTo(cx + hw * 0.36, cy - width * 0.08);
  ctx.lineTo(cx + hw * 0.46, cy);
  ctx.lineTo(cx + hw, cy);
  ctx.stroke();
  ctx.restore();
}

function drawSoftCloudPuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
  grad.addColorStop(0.6, `rgba(255,248,252,${alpha * 0.55})`);
  grad.addColorStop(1, 'rgba(255,248,252,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  alphaTop = 0.82,
  alphaBottom = 0.66
) {
  ctx.save();
  ctx.shadowColor = 'rgba(168, 28, 59, 0.16)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 12;
  const fill = ctx.createLinearGradient(x, y, x, y + h);
  fill.addColorStop(0, `rgba(255,255,255,${alphaTop})`);
  fill.addColorStop(1, `rgba(255,242,246,${alphaBottom})`);
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, Math.max(4, r - 1.5));
  ctx.strokeStyle = 'rgba(210, 120, 145, 0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawTabHeader(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 20);
  ctx.quadraticCurveTo(x, y, x + 22, y);
  ctx.lineTo(x + w - 26, y);
  ctx.quadraticCurveTo(x + w - 6, y, x + w, y + h * 0.65);
  ctx.lineTo(x + w + 16, y + h);
  ctx.closePath();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(255,255,255,0.96)');
  grad.addColorStop(1, 'rgba(255,246,249,0.90)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawLaurelWreath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colorA: string,
  colorB: string
) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const angleDeg = 132 - i * 18.5;
      const angle = (angleDeg * Math.PI) / 180;
      const lx = cx + side * Math.sin(angle) * radius;
      const ly = cy + Math.cos(angle) * radius;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (Math.PI * 0.42 - i * 0.24));
      const leafGrad = ctx.createLinearGradient(-5, -10, 5, 10);
      leafGrad.addColorStop(0, colorA);
      leafGrad.addColorStop(1, colorB);
      ctx.fillStyle = leafGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawMilestoneMedal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tier: 1 | 5 | 10 | 20,
  unlocked: boolean
) {
  ctx.save();
  if (!unlocked) {
    ctx.globalAlpha = 0.44;
    ctx.filter = 'grayscale(70%)';
  }

  ctx.save();
  ctx.shadowColor = unlocked ? 'rgba(130, 18, 42, 0.24)' : 'rgba(60, 60, 70, 0.14)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  if (tier === 1) {
    // Silver ring with ruby blood drop
    const ringGrad = ctx.createLinearGradient(cx - 34, cy - 34, cx + 34, cy + 34);
    ringGrad.addColorStop(0, '#FFFFFF');
    ringGrad.addColorStop(0.5, '#D1D5DB');
    ringGrad.addColorStop(1, '#9CA3AF');
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 34, 0, Math.PI * 2);
    ctx.fillStyle = ringGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + 2, 27, 0, Math.PI * 2);
    ctx.fillStyle = '#FDF2F5';
    ctx.fill();

    drawDropletPath(ctx, cx, cy - 1, 25, 34);
    const dropGrad = ctx.createRadialGradient(cx - 8, cy - 12, 3, cx, cy + 4, 38);
    dropGrad.addColorStop(0, '#FF4D6D');
    dropGrad.addColorStop(0.42, '#C80F30');
    dropGrad.addColorStop(1, '#7A061C');
    ctx.fillStyle = dropGrad;
    ctx.fill();

    // Gloss highlight
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx - 9, cy - 7, 4.5, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1+', cx, cy + 2);
    ctx.font = '600 9.5px "DM Sans", sans-serif';
    ctx.fillText('Donation', cx, cy + 17);
  } else if (tier === 5) {
    // Golden star crest with laurel wings
    drawLaurelWreath(ctx, cx, cy + 3, 35, '#FCD34D', '#B45309');

    drawStarPath(ctx, cx, cy - 28, 5, 9, 4.2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();

    const goldRing = ctx.createLinearGradient(cx - 28, cy - 28, cx + 28, cy + 28);
    goldRing.addColorStop(0, '#FEF08A');
    goldRing.addColorStop(0.5, '#F59E0B');
    goldRing.addColorStop(1, '#B45309');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 28, 0, Math.PI * 2);
    ctx.fillStyle = goldRing;
    ctx.fill();

    const coreGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy + 5, 28);
    coreGrad.addColorStop(0, '#EA580C');
    coreGrad.addColorStop(1, '#9A3412');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 22, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('5+', cx, cy + 1);
    ctx.font = '600 8.5px "DM Sans", sans-serif';
    ctx.fillText('Donations', cx, cy + 15);
  } else if (tier === 10) {
    // Silver laurel with sapphire shield core
    drawLaurelWreath(ctx, cx, cy + 3, 35, '#F3F4F6', '#6B7280');

    drawStarPath(ctx, cx, cy - 28, 5, 9, 4.2);
    ctx.fillStyle = '#CBD5E1';
    ctx.fill();

    const silverRing = ctx.createLinearGradient(cx - 28, cy - 28, cx + 28, cy + 28);
    silverRing.addColorStop(0, '#FFFFFF');
    silverRing.addColorStop(0.5, '#CBD5E1');
    silverRing.addColorStop(1, '#64748B');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 28, 0, Math.PI * 2);
    ctx.fillStyle = silverRing;
    ctx.fill();

    const navyGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy + 5, 26);
    navyGrad.addColorStop(0, '#2563EB');
    navyGrad.addColorStop(0.45, '#1E3A8A');
    navyGrad.addColorStop(1, '#0F172A');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 22, 0, Math.PI * 2);
    ctx.fillStyle = navyGrad;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 18.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('10+', cx, cy + 1);
    ctx.font = '600 8px "DM Sans", sans-serif';
    ctx.fillText('Donations', cx, cy + 15);
  } else {
    // Grand golden laurel with royal crimson disc
    drawLaurelWreath(ctx, cx, cy + 3, 37, '#FDE047', '#A16207');

    drawStarPath(ctx, cx, cy - 29, 5, 10, 4.5);
    ctx.fillStyle = '#FACC15';
    ctx.fill();

    const goldRing = ctx.createLinearGradient(cx - 29, cy - 29, cx + 29, cy + 29);
    goldRing.addColorStop(0, '#FEF08A');
    goldRing.addColorStop(0.5, '#EAB308');
    goldRing.addColorStop(1, '#854D0E');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 29, 0, Math.PI * 2);
    ctx.fillStyle = goldRing;
    ctx.fill();

    const royalGrad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy + 5, 28);
    royalGrad.addColorStop(0, '#EF4444');
    royalGrad.addColorStop(0.55, '#B91C1C');
    royalGrad.addColorStop(1, '#7F1D1D');
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 23, 0, Math.PI * 2);
    ctx.fillStyle = royalGrad;
    ctx.fill();

    ctx.fillStyle = '#FEF9C3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('20+', cx, cy + 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 8px "DM Sans", sans-serif';
    ctx.fillText('Donations', cx, cy + 15);
  }

  ctx.restore();
  ctx.restore();

  // Caption label below medal
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = unlocked ? '#A80D2B' : '#64748B';
  ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${tier}+`, cx, cy + 52);
  ctx.fillStyle = unlocked ? '#1E242D' : '#64748B';
  ctx.font = '600 15.5px "DM Sans", sans-serif';
  ctx.fillText(tier === 1 ? 'Donation' : 'Donations', cx, cy + 74);
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): { linesDrawn: number; lastLineWidth: number; lastLineY: number } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { linesDrawn: 0, lastLineWidth: 0, lastLineY: y };
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        current = word;
      } else if (lines.length >= maxLines) {
        break;
      } else {
        current = word;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  // Ellipsize last line if overflowed
  if (lines.length === maxLines) {
    let last = lines[maxLines - 1];
    if (words.join(' ').length > lines.join(' ').length && !last.endsWith('…')) {
      while (last.length > 4 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });

  const lastLine = lines[lines.length - 1] || '';
  return {
    linesDrawn: lines.length,
    lastLineWidth: ctx.measureText(lastLine).width,
    lastLineY: y + (lines.length - 1) * lineHeight,
  };
}

function drawGraduationCapIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 0.42);
  ctx.lineTo(cx + size * 0.68, cy - size * 0.08);
  ctx.lineTo(cx, cy + size * 0.24);
  ctx.lineTo(cx - size * 0.68, cy - size * 0.08);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - size * 0.42, cy + size * 0.14);
  ctx.lineTo(cx - size * 0.42, cy + size * 0.44);
  ctx.quadraticCurveTo(cx, cy + size * 0.66, cx + size * 0.42, cy + size * 0.44);
  ctx.lineTo(cx + size * 0.42, cy + size * 0.14);
  ctx.lineTo(cx, cy + size * 0.34);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.64, cy - size * 0.06);
  ctx.lineTo(cx + size * 0.64, cy + size * 0.38);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + size * 0.64, cy + size * 0.44, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrophyIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Cup body
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 11);
  ctx.lineTo(cx + 10, cy - 11);
  ctx.lineTo(cx + 7, cy + 1);
  ctx.quadraticCurveTo(cx, cy + 7, cx - 7, cy + 1);
  ctx.closePath();
  ctx.fill();
  // Handles
  ctx.beginPath();
  ctx.arc(cx - 10, cy - 6, 4.5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 10, cy - 6, 4.5, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  // Stem & base
  ctx.fillRect(cx - 2.5, cy + 5, 5, 6);
  roundedRectPath(ctx, cx - 8, cy + 10, 16, 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawPersonIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy - 7, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy + 12);
  ctx.quadraticCurveTo(cx - 13, cy + 1, cx, cy + 1);
  ctx.quadraticCurveTo(cx + 13, cy + 1, cx + 13, cy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCalendarIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  roundedRectPath(ctx, cx - 18, cy - 14, 36, 32, 6);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(cx - 18, cy - 14, 36, 11, [6, 6, 0, 0]);
  ctx.fill();
  ctx.fillRect(cx - 10, cy - 19, 4.5, 9);
  ctx.fillRect(cx + 5.5, cy - 19, 4.5, 9);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillRect(cx - 11 + c * 9, cy + 1 + r * 7, 4.5, 4);
    }
  }
  ctx.restore();
}

function drawMapPinIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 8, Math.PI * 0.85, Math.PI * 0.15, false);
  ctx.lineTo(cx, cy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#820A22';
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPeopleGroupIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  // Center person
  ctx.beginPath();
  ctx.arc(cx, cy - 6, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 12);
  ctx.quadraticCurveTo(cx - 11, cy + 2, cx, cy + 2);
  ctx.quadraticCurveTo(cx + 11, cy + 2, cx + 11, cy + 12);
  ctx.closePath();
  ctx.fill();
  // Side people
  for (const side of [-1, 1]) {
    const sx = cx + side * 14;
    ctx.beginPath();
    ctx.arc(sx, cy - 2, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx - 7, cy + 12);
    ctx.quadraticCurveTo(sx - 7, cy + 4, sx, cy + 4);
    ctx.quadraticCurveTo(sx + 7, cy + 4, sx + 7, cy + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawShareNodesIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  const p1 = { x: cx - 9, y: cy };
  const p2 = { x: cx + 8, y: cy - 8 };
  const p3 = { x: cx + 8, y: cy + 8 };
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.stroke();
  for (const pt of [p1, p2, p3]) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSwooshLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  color: string
) {
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - 10;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my - thickness, x2, y2);
  ctx.quadraticCurveTo(mx, my + thickness * 0.7, x1, y1 + thickness * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function renderDonorPhotocard(
  canvas: HTMLCanvasElement,
  data: DonorPhotocardData
): Promise<{ taintedPortraitFallback: boolean }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 1200)),
      ]);
    } catch {
      // Proceed with fallback fonts
    }
  }

  const size = PHOTOCARD_SIZE;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { taintedPortraitFallback: false };

  // Preload campus backdrop & portrait in parallel
  const [buildingImg, rawPortraitImg] = await Promise.all([
    loadImageSafe(szmcBuildingClean, false),
    loadImageSafe(data.portraitUrl, true),
  ]);

  let taintedPortraitFallback = false;
  if (data.portraitUrl && !rawPortraitImg) {
    taintedPortraitFallback = true;
  }

  // 1. Background sky gradient (pale lavender-blue top-left -> rose pink bottom-right)
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#E1E9FB');
  bg.addColorStop(0.26, '#F4EAF8');
  bg.addColorStop(0.55, '#FDE3EC');
  bg.addColorStop(0.84, '#F9C9DC');
  bg.addColorStop(1, '#F2B5CF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Soft pastel cloud puffs across top sky
  drawSoftCloudPuff(ctx, 180, 120, 260, 140, 0.72);
  drawSoftCloudPuff(ctx, 510, 75, 290, 125, 0.65);
  drawSoftCloudPuff(ctx, 780, 140, 270, 130, 0.52);
  drawSoftCloudPuff(ctx, 410, 320, 320, 190, 0.52);
  drawSoftCloudPuff(ctx, 140, 620, 310, 200, 0.44);
  drawSoftCloudPuff(ctx, 880, 560, 320, 190, 0.38);

  // Subtle decorative pink rose glow behind giant blood drop
  const dropHalo = ctx.createRadialGradient(936, 260, 20, 936, 260, 220);
  dropHalo.addColorStop(0, 'rgba(232, 82, 118, 0.30)');
  dropHalo.addColorStop(1, 'rgba(232, 82, 118, 0)');
  ctx.fillStyle = dropHalo;
  ctx.beginPath();
  ctx.arc(936, 260, 220, 0, Math.PI * 2);
  ctx.fill();

  // Floating translucent background droplets (top-right & mid-right)
  ctx.save();
  ctx.globalAlpha = 0.24;
  drawDropletPath(ctx, 1020, 126, 72, 106);
  const ghostGrad1 = ctx.createLinearGradient(960, 40, 1060, 230);
  ghostGrad1.addColorStop(0, '#E87996');
  ghostGrad1.addColorStop(1, '#F9C3D3');
  ctx.fillStyle = ghostGrad1;
  ctx.fill();

  ctx.globalAlpha = 0.16;
  drawDropletPath(ctx, 770, 376, 18, 25);
  ctx.fillStyle = '#D94366';
  ctx.fill();
  ctx.restore();

  // 2. Top-left brand lockup: glossy blood drop with white heart-ECG + Sondhani
  drawDropletPath(ctx, 104, 66, 30, 40);
  const brandDropGrad = ctx.createRadialGradient(94, 52, 4, 104, 72, 46);
  brandDropGrad.addColorStop(0, '#FF4969');
  brandDropGrad.addColorStop(0.45, '#CE1132');
  brandDropGrad.addColorStop(1, '#7D061B');
  ctx.fillStyle = brandDropGrad;
  ctx.fill();
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(94, 50, 4.5, 9, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  drawHeartPath(ctx, 104, 73, 18);
  ctx.stroke();
  drawPulseLine(ctx, 104, 74, 30, '#FFFFFF', 2.4);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#B10D2E';
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Sondhani', 154, 66);

  ctx.fillStyle = '#1E242D';
  ctx.font = '600 19px "DM Sans", sans-serif';
  ctx.fillText('Blood Donation Network', 157, 92);

  // Subtle vertical separator beside brand name
  ctx.strokeStyle = 'rgba(130, 45, 65, 0.32)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(398, 28);
  ctx.lineTo(398, 96);
  ctx.stroke();

  // 3. Top-right script tagline: "Together for Life" + outline heart
  ctx.save();
  ctx.translate(848, 68);
  ctx.rotate(-0.045);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#C2102C';
  ctx.font = '700 62px "Caveat", "Fraunces", cursive';
  ctx.fillText('Together for Life', 0, 0);
  drawSwooshLine(ctx, -108, 16, 118, 6, 4.8, '#C8102E');
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#B50D2C';
  ctx.lineWidth = 3.2;
  drawHeartPath(ctx, 1004, 48, 19);
  ctx.stroke();
  ctx.restore();

  // 4. Portrait left-side swooping silk ribbon (back fold)
  ctx.save();
  const ribbonBack = ctx.createLinearGradient(0, 220, 220, 530);
  ribbonBack.addColorStop(0, '#D41236');
  ribbonBack.addColorStop(0.55, '#9F0924');
  ribbonBack.addColorStop(1, '#E02448');
  ctx.fillStyle = ribbonBack;
  ctx.beginPath();
  ctx.moveTo(-10, 218);
  ctx.bezierCurveTo(60, 280, 120, 390, 22, 470);
  ctx.bezierCurveTo(-18, 505, 16, 560, 100, 565);
  ctx.lineTo(90, 540);
  ctx.bezierCurveTo(28, 532, 18, 492, 52, 464);
  ctx.bezierCurveTo(132, 394, 72, 270, -10, 200);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Outer translucent white halo frame behind portrait
  ctx.save();
  roundedRectPath(ctx, 56, 134, 356, 434, 38);
  ctx.strokeStyle = 'rgba(255,255,255,0.68)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // 5. Donor Portrait rounded card
  const px = 70;
  const py = 128;
  const pw = 328;
  const ph = 420;
  const pr = 34;

  ctx.save();
  ctx.shadowColor = 'rgba(130, 18, 42, 0.24)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  roundedRectPath(ctx, px, py, pw, ph, pr);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, px, py, pw, ph, pr);
  ctx.clip();

  if (rawPortraitImg) {
    // Object-cover biased slightly toward top (0.22) so faces/heads aren't cropped
    const imgRatio = rawPortraitImg.width / Math.max(1, rawPortraitImg.height);
    const boxRatio = pw / ph;
    let drawW = pw;
    let drawH = ph;
    let drawX = px;
    let drawY = py;
    if (imgRatio > boxRatio) {
      drawH = ph;
      drawW = ph * imgRatio;
      drawX = px - (drawW - pw) / 2;
    } else {
      drawW = pw;
      drawH = pw / imgRatio;
      drawY = py - (drawH - ph) * 0.22;
    }
    ctx.drawImage(rawPortraitImg, drawX, drawY, drawW, drawH);
  } else {
    const pGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    pGrad.addColorStop(0, '#8A1934');
    pGrad.addColorStop(0.5, '#661126');
    pGrad.addColorStop(1, '#3D0916');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, py, pw, ph);

    // Subtle concentric rings
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + ph * 0.44, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + pw / 2, py + ph * 0.44, 134, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 96px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(getInitials(data.fullName), px + pw / 2, py + ph * 0.44);

    ctx.fillStyle = 'rgba(255,230,236,0.88)';
    ctx.font = '600 18px "DM Sans", sans-serif';
    ctx.fillText('Sondhani Verified Donor', px + pw / 2, py + ph * 0.66);
  }
  ctx.restore();

  // Crisp glossy white portrait border
  ctx.save();
  roundedRectPath(ctx, px, py, pw, ph, pr);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.restore();

  // Front swooping crimson silk ribbon curling across bottom edge of portrait
  ctx.save();
  ctx.shadowColor = 'rgba(110, 8, 28, 0.30)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  const ribbonFront = ctx.createLinearGradient(0, 405, 420, 560);
  ribbonFront.addColorStop(0, '#9E0A26');
  ribbonFront.addColorStop(0.28, '#E31D42');
  ribbonFront.addColorStop(0.54, '#920822');
  ribbonFront.addColorStop(0.82, '#D91A3E');
  ribbonFront.addColorStop(1, '#F87171');
  ctx.fillStyle = ribbonFront;
  ctx.beginPath();
  ctx.moveTo(-10, 396);
  ctx.bezierCurveTo(60, 476, 178, 562, 378, 514);
  ctx.lineTo(392, 536);
  ctx.bezierCurveTo(176, 594, 40, 510, -10, 434);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Ribbon specular edge highlight
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 224, 232, 0.52)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, 408);
  ctx.bezierCurveTo(60, 488, 176, 570, 372, 522);
  ctx.stroke();
  ctx.restore();

  // Glossy 3D Heart + ECG Badge at portrait bottom-right
  ctx.save();
  ctx.shadowColor = 'rgba(130, 12, 34, 0.36)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawHeartPath(ctx, 374, 514, 52);
  const badgeHeartGrad = ctx.createRadialGradient(356, 492, 8, 374, 520, 74);
  badgeHeartGrad.addColorStop(0, '#FF5C78');
  badgeHeartGrad.addColorStop(0.45, '#CA0D2E');
  badgeHeartGrad.addColorStop(1, '#750419');
  ctx.fillStyle = badgeHeartGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.stroke();
  ctx.restore();
  drawPulseLine(ctx, 374, 514, 74, '#FFFFFF', 4.4);

  // 6. Active Donor Status Pill
  const statusPalette =
    data.availabilityStatus === 'available'
      ? { bg1: '#DDF7DC', bg2: '#C7EFC4', border: 'rgba(22, 163, 74, 0.25)', icon: '#16A34A', text: '#166534' }
      : data.availabilityStatus === 'ineligible'
      ? { bg1: '#FEF3C7', bg2: '#FDE68A', border: 'rgba(217, 119, 6, 0.30)', icon: '#D97706', text: '#92400E' }
      : { bg1: '#E5E7EB', bg2: '#D1D5DB', border: 'rgba(100, 116, 139, 0.30)', icon: '#64748B', text: '#334155' };

  const statusText = (data.statusLabel || getPhotocardStatusLabel(data.availabilityStatus)).trim();
  ctx.font = '700 20px "DM Sans", sans-serif';
  const pillW = Math.min(260, Math.max(152, ctx.measureText(statusText).width + 62));
  const pillX = 452;
  const pillY = 128;
  const pillH = 42;

  ctx.save();
  roundedRectPath(ctx, pillX, pillY, pillW, pillH, 21);
  const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX, pillY + pillH);
  pillGrad.addColorStop(0, statusPalette.bg1);
  pillGrad.addColorStop(1, statusPalette.bg2);
  ctx.fillStyle = pillGrad;
  ctx.fill();
  ctx.strokeStyle = statusPalette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = statusPalette.icon;
  ctx.beginPath();
  ctx.arc(pillX + 22, pillY + pillH / 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pillX + 16.5, pillY + pillH / 2);
  ctx.lineTo(pillX + 20.5, pillY + pillH / 2 + 4);
  ctx.lineTo(pillX + 27.5, pillY + pillH / 2 - 4);
  ctx.stroke();

  ctx.fillStyle = statusPalette.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 19.5px "DM Sans", sans-serif';
  ctx.fillText(statusText, pillX + 42, pillY + pillH / 2 + 0.5);
  ctx.restore();

  // 7. Donor Full Name (auto-scaled to stay crisp left of the giant blood drop)
  const nameMaxW = 368;
  let nameFontSize = 52;
  ctx.font = `800 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
  while (nameFontSize > 28 && ctx.measureText(data.fullName).width > nameMaxW) {
    nameFontSize -= 2;
    ctx.font = `800 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#121926';
  ctx.fillText(data.fullName, 452, 232, nameMaxW);

  // Academic batch / year subtitle
  drawGraduationCapIcon(ctx, 474, 266, 26, '#3C4B62');
  ctx.fillStyle = '#475569';
  ctx.font = '600 27px "DM Sans", sans-serif';
  ctx.fillText(data.batchLabel, 504, 276, 312);

  // Quote (italic serif + tapering crimson underline)
  const quoteLines = (data.quote || 'I Donate Blood.\nI Save Lives.')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2);

  ctx.fillStyle = '#860B24';
  ctx.font = 'italic 700 31px "Fraunces", Georgia, serif';
  if (quoteLines[0]) {
    ctx.fillText(`“ ${quoteLines[0]}`, 452, 330, 344);
  }
  if (quoteLines[1]) {
    ctx.fillText(`${quoteLines[1]}”`, 476, 368, 322);
  } else if (quoteLines[0]) {
    const w0 = ctx.measureText(`“ ${quoteLines[0]}`).width;
    ctx.fillText('”', 452 + Math.min(w0, 326), 330);
  }
  drawSwooshLine(ctx, 514, 392, 704, 384, 3.8, '#CC1433');

  // 8. Giant 3D Glossy Blood Group Droplet (top-right)
  const dcx = 936;
  const dcy = 278;

  // Orbital white energy ring behind drop
  ctx.save();
  ctx.translate(dcx, dcy + 14);
  ctx.rotate(-0.22);
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 42, 0, Math.PI * 1.05, Math.PI * 1.98);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(138, 12, 36, 0.36)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 18;
  drawDropletPath(ctx, dcx, dcy, 88, 118);
  const bigDropGrad = ctx.createRadialGradient(dcx - 28, dcy - 44, 8, dcx, dcy + 14, 138);
  bigDropGrad.addColorStop(0, '#FF4D6B');
  bigDropGrad.addColorStop(0.32, '#DF1235');
  bigDropGrad.addColorStop(0.75, '#A80924');
  bigDropGrad.addColorStop(1, '#680214');
  ctx.fillStyle = bigDropGrad;
  ctx.fill();
  ctx.restore();

  // Inner specular gloss highlight on giant drop
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.40)';
  ctx.beginPath();
  ctx.ellipse(dcx - 42, dcy - 22, 11, 28, 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.ellipse(dcx - 12, dcy - 76, 6, 16, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Orbital white energy ring in front of drop
  ctx.save();
  ctx.translate(dcx, dcy + 20);
  ctx.rotate(-0.20);
  ctx.strokeStyle = 'rgba(255,255,255,0.86)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 124, 40, 0, 0.08, Math.PI * 0.94);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.50)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 8, 108, 30, 0.24, 0.25, Math.PI * 0.88);
  ctx.stroke();
  ctx.restore();

  // Blood group text inside giant droplet
  const bgText = data.bloodGroup || 'O+';
  const bgFontSize = bgText.length >= 3 ? 66 : 84;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(70, 0, 12, 0.35)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${bgFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(bgText, dcx, dcy + 20);
  ctx.shadowBlur = 0;
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillStyle = 'rgba(255,245,247,0.96)';
  ctx.fillText('Blood Group', dcx, dcy + 72);
  ctx.restore();

  // 9. Frosted Glass 3-Column Stats Strip
  const sx = 452;
  const sy = 418;
  const sw = 584;
  const sh = 160;
  drawGlassCard(ctx, sx, sy, sw, sh, 28, 0.84, 0.70);

  // Subtle vertical separators
  ctx.strokeStyle = 'rgba(175, 25, 55, 0.35)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(sx + 188, sy + 28);
  ctx.lineTo(sx + 188, sy + sh - 28);
  ctx.moveTo(sx + 382, sy + 28);
  ctx.lineTo(sx + 382, sy + sh - 28);
  ctx.stroke();

  const plus = data.showPlusSuffix && data.donationCount > 0 ? '+' : '';
  const livesEst = data.donationCount * 3;
  const col1X = sx + 94;
  const col2X = sx + 285;
  const col3X = sx + 483;

  // Col 1: Total Donations
  drawDropletPath(ctx, col1X, sy + 36, 14, 20);
  const miniDropGrad = ctx.createLinearGradient(col1X, sy + 16, col1X, sy + 56);
  miniDropGrad.addColorStop(0, '#EF2345');
  miniDropGrad.addColorStop(1, '#9E0A26');
  ctx.fillStyle = miniDropGrad;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#A80D2B';
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${data.donationCount}${plus}`, col1X, sy + 108);
  ctx.fillStyle = '#1E242D';
  ctx.font = '600 18.5px "DM Sans", sans-serif';
  ctx.fillText('Total Donations', col1X, sy + 136);

  // Col 2: Lives Saved (Est.)
  drawHeartPath(ctx, col2X, sy + 36, 20);
  ctx.fillStyle = '#CC1232';
  ctx.fill();
  drawPulseLine(ctx, col2X, sy + 36, 30, '#FFFFFF', 2.4);
  ctx.fillStyle = '#A80D2B';
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(livesEst > 0 ? `~${livesEst}${plus}` : '0', col2X, sy + 108);
  ctx.fillStyle = '#1E242D';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('Lives Saved', col2X, sy + 132);
  ctx.fillText('(Est.)', col2X, sy + 150);

  // Col 3: Last Donation
  drawCalendarIcon(ctx, col3X, sy + 38, '#C8102E');
  ctx.fillStyle = '#A80D2B';
  const dateText = data.lastDonationLabel || 'First Soon';
  let dateFont = 29;
  ctx.font = `800 ${dateFont}px "Plus Jakarta Sans", sans-serif`;
  while (dateFont > 20 && ctx.measureText(dateText).width > 176) {
    dateFont -= 1;
    ctx.font = `800 ${dateFont}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillText(dateText, col3X, sy + 104, 176);
  ctx.fillStyle = '#1E242D';
  ctx.font = '600 18.5px "DM Sans", sans-serif';
  ctx.fillText('Last Donation', col3X, sy + 136);

  // 10. Middle-Left Card: My Achievements
  const ax = 42;
  const ay = 626;
  const aw = 490;
  const ah = 186;
  drawTabHeader(ctx, ax + 2, ay - 36, 272, 46);
  drawGlassCard(ctx, ax, ay, aw, ah, 26, 0.78, 0.62);
  // Seamless cover for tab notch seam
  ctx.fillStyle = 'rgba(255,250,252,0.88)';
  ctx.fillRect(ax + 10, ay - 2, 264, 12);

  drawTrophyIcon(ctx, ax + 34, ay - 12, '#B10D2E');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#A80D2B';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('My Achievements', ax + 60, ay - 11);

  const tiers: Array<1 | 5 | 10 | 20> = [1, 5, 10, 20];
  tiers.forEach((tier, idx) => {
    const mcx = ax + 70 + idx * 116;
    const mcy = ay + 66;
    drawMilestoneMedal(ctx, mcx, mcy, tier, data.donationCount >= tier);
  });

  // 11. Campus Building Illustration (right bottom behind About Me edge & above footer wave)
  if (buildingImg) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    const bw = 640;
    const bh = bw * (buildingImg.height / Math.max(1, buildingImg.width));
    ctx.drawImage(buildingImg, size - bw + 20, 742, bw, bh);
    ctx.restore();
  }

  // Soft rose gradient wash across bottom of building so it blends into wave cleanly
  const bldgFade = ctx.createLinearGradient(0, 740, 0, 972);
  bldgFade.addColorStop(0, 'rgba(253, 227, 236, 0.36)');
  bldgFade.addColorStop(0.65, 'rgba(249, 201, 220, 0.14)');
  bldgFade.addColorStop(1, 'rgba(218, 60, 96, 0.25)');
  ctx.fillStyle = bldgFade;
  ctx.fillRect(460, 740, 620, 232);

  // 12. Middle-Right Card: About Me
  const bx = 554;
  const by = 626;
  const bw = 486;
  const bh = 186;
  drawTabHeader(ctx, bx + 2, by - 36, 188, 46);
  drawGlassCard(ctx, bx, by, bw, bh, 26, 0.86, 0.72);
  ctx.fillStyle = 'rgba(255,250,252,0.92)';
  ctx.fillRect(bx + 10, by - 2, 180, 12);

  drawPersonIcon(ctx, bx + 34, by - 12, '#B10D2E');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#A80D2B';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('About Me', bx + 58, by - 11);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#1E242D';
  ctx.font = '500 21px "DM Sans", sans-serif';
  const bioResult = drawWrappedText(
    ctx,
    data.bio || buildDefaultPhotocardBio({ fullName: data.fullName, bloodGroup: data.bloodGroup, batch: data.batchLabel } as Donor),
    bx + 26,
    by + 48,
    bw - 52,
    30,
    5
  );
  // Small red heart right after bio text
  if (bioResult.linesDrawn > 0 && bioResult.lastLineWidth < bw - 82) {
    ctx.fillStyle = '#C8102E';
    drawHeartPath(ctx, bx + 26 + bioResult.lastLineWidth + 18, bioResult.lastLineY - 7, 10);
    ctx.fill();
  }

  // 13. Bottom-Left Callout Card ("A Small Drop Can Make a Big Difference.")
  const cx = 42;
  const cy = 834;
  const cw = 490;
  const ch = 128;
  drawGlassCard(ctx, cx, cy, cw, ch, 24, 0.88, 0.74);

  // Curved crimson left accent cap (exact match to screenshot)
  ctx.save();
  roundedRectPath(ctx, cx, cy, cw, ch, 24);
  ctx.clip();
  const capGrad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
  capGrad.addColorStop(0, '#B50D2C');
  capGrad.addColorStop(1, '#78041A');
  ctx.fillStyle = capGrad;
  ctx.fillRect(cx, cy, 16, ch);
  ctx.restore();

  // Heart with pulse line on left of callout card
  drawHeartPath(ctx, cx + 68, cy + 56, 34);
  const callHeartGrad = ctx.createRadialGradient(cx + 56, cy + 40, 4, cx + 68, cy + 60, 48);
  callHeartGrad.addColorStop(0, '#F02448');
  callHeartGrad.addColorStop(1, '#8C0820');
  ctx.fillStyle = callHeartGrad;
  ctx.fill();
  drawPulseLine(ctx, cx + 68, cy + 56, 54, '#FFFFFF', 3.4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#6B0C20';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A Small Drop Can', cx + 118, cy + 45);
  ctx.fillText('Make a Big Difference.', cx + 118, cy + 79);

  ctx.fillStyle = '#334155';
  ctx.font = 'italic 500 18px "DM Sans", sans-serif';
  ctx.fillText("Let's build a healthier, kinder community together.", cx + 118, cy + 108, 358);

  drawSwooshLine(ctx, cx + 178, cy + 132, cx + 382, cy + 124, 3.2, '#C8102E');

  // 14. Location Pill above right footer wave
  const locText = (data.unitLocation || 'Sondhani SZMC Unit, Bogura').trim();
  ctx.font = '600 17px "DM Sans", sans-serif';
  const locW = Math.min(310, Math.max(210, ctx.measureText(locText).width + 52));
  const locX = size - 44 - locW;
  const locY = 916;
  const locH = 38;

  ctx.save();
  ctx.shadowColor = 'rgba(90, 4, 22, 0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundedRectPath(ctx, locX, locY, locW, locH, 19);
  ctx.fillStyle = '#820A22';
  ctx.fill();
  ctx.restore();
  drawMapPinIcon(ctx, locX + 24, locY + locH / 2 + 1, '#FFFFFF');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 16.5px "DM Sans", sans-serif';
  ctx.fillText(locText, locX + 42, locY + locH / 2 + 0.5, locW - 56);

  // 15. Layered Crimson Flowing Footer Waves
  // Back bright rose wave
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 962);
  ctx.bezierCurveTo(180, 932, 360, 996, 560, 976);
  ctx.bezierCurveTo(780, 954, 920, 998, size, 948);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  const wave1 = ctx.createLinearGradient(0, 940, size, 1020);
  wave1.addColorStop(0, '#D91C42');
  wave1.addColorStop(0.5, '#F43F5E');
  wave1.addColorStop(1, '#BE123C');
  ctx.fillStyle = wave1;
  ctx.fill();
  ctx.restore();

  // Middle deep crimson wave
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 986);
  ctx.bezierCurveTo(210, 958, 410, 1012, 660, 988);
  ctx.bezierCurveTo(860, 968, 970, 990, size, 962);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  const wave2 = ctx.createLinearGradient(0, 970, size, size);
  wave2.addColorStop(0, '#A50B29');
  wave2.addColorStop(0.52, '#880620');
  wave2.addColorStop(1, '#6B0318');
  ctx.fillStyle = wave2;
  ctx.fill();
  ctx.restore();

  // Darkest foreground base curve
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 1012);
  ctx.bezierCurveTo(280, 988, 600, 1028, size, 984);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  const wave3 = ctx.createLinearGradient(0, 1000, size, size);
  wave3.addColorStop(0, '#6B0218');
  wave3.addColorStop(1, '#4A0111');
  ctx.fillStyle = wave3;
  ctx.fill();
  ctx.restore();

  // 16. Footer Content Row
  // Left: People icon + Serving Humanity Since 1992
  drawPeopleGroupIcon(ctx, 68, 1030, '#FFFFFF');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.font = '600 18.5px "DM Sans", sans-serif';
  ctx.fillText('Serving Humanity Since 1992', 102, 1032);

  // Center: lines + Sondhani | Blood Donation Network
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(356, 1028);
  ctx.lineTo(400, 1028);
  ctx.moveTo(744, 1028);
  ctx.lineTo(788, 1028);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19.5px "Plus Jakarta Sans", sans-serif';
  const brandMid = 'Sondhani  |  ';
  const subMid = 'Blood Donation Network';
  const brandMidW = ctx.measureText(brandMid).width;
  ctx.font = 'italic 500 18.5px "DM Sans", sans-serif';
  const subMidW = ctx.measureText(subMid).width;
  const startMidX = 572 - (brandMidW + subMidW) / 2;

  ctx.textAlign = 'left';
  ctx.font = '700 19.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(brandMid, startMidX, 1030);
  ctx.font = 'italic 500 18.5px "DM Sans", sans-serif';
  ctx.fillText(subMid, startMidX + brandMidW, 1030);

  // Right: Outlined "Share Profile" pill graphic
  const spx = 858;
  const spy = 1005;
  const spw = 186;
  const sph = 48;
  ctx.save();
  roundedRectPath(ctx, spx, spy, spw, sph, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawShareNodesIcon(ctx, spx + 32, spy + sph / 2, '#FFFFFF');
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('Share Profile', spx + 58, spy + sph / 2 + 0.5);
  ctx.restore();

  return { taintedPortraitFallback };
}

export function canvasToPngFile(
  canvas: HTMLCanvasElement,
  fileName: string
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not export photocard image.'));
          return;
        }
        resolve(new File([blob], fileName, { type: 'image/png' }));
      },
      'image/png',
      1.0
    );
  });
}

export function buildPhotocardFileName(fullName: string, bloodGroup: string): string {
  const slug = fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'donor';
  const bg = bloodGroup.toLowerCase().replace('+', 'pos').replace('-', 'neg');
  return `sondhani-photocard-${slug}-${bg}.png`;
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, fileName: string) {
  const url = canvas.toDataURL('image/png', 1.0);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
