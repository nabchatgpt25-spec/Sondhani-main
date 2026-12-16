import React, { useEffect } from 'react';
import { X, Award, Sparkles, FileCheck2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Achievement } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface AchievementUnlockModalProps {
  achievement: Achievement | null;
  onClose: () => void;
  onViewCertificate?: () => void;
}

export const AchievementUnlockModal: React.FC<AchievementUnlockModalProps> = ({
  achievement,
  onClose,
  onViewCertificate,
}) => {
  useModalScrollLock(Boolean(achievement));

  useEffect(() => {
    if (achievement) {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#761D32', '#B92F45', '#8CA69A', '#D97706'],
      });
    }
  }, [achievement]);

  useEffect(() => {
    if (!achievement) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [achievement, onClose]);

  if (!achievement) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={achievement.name}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,rgba(255,255,255,0.9),rgba(255,244,247,0.78))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.9),rgba(14,18,24,0.84))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/95 dark:border-white/15 p-5 sm:p-7 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.34),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] text-center animate-scale-up">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close achievement dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Badge reveal visual */}
        <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] flex items-center justify-center text-white shadow-[0_14px_30px_-6px_rgba(185,28,44,0.55),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)]">
          <Award className="w-9 h-9" />
        </div>

        {/* Milestone info */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 dark:bg-white/10 border border-white/90 dark:border-white/15 text-[11px] font-semibold tracking-wider uppercase text-[#92621A] dark:text-[#FBBF24] mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Achievement Unlocked</span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171E26] dark:text-white tracking-tight mb-1.5">
          {achievement.name}
        </h2>
        <p className="inline-flex items-center px-3 py-0.5 rounded-full bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white text-[11px] font-bold mb-3 uppercase tracking-wider tabular-nums shadow-xs">
          {achievement.threshold} Verified Donations
        </p>

        <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] leading-relaxed max-w-xs mx-auto mb-5">
          {achievement.description}
        </p>

        <div className="p-3.5 rounded-2xl bg-[#ECF7F2]/75 dark:bg-[#132920]/65 backdrop-blur-md border border-[#8CA69A]/45 dark:border-[#8CA69A]/25 text-xs space-y-1 mb-5">
          <p className="font-semibold text-[#1E4033] dark:text-[#A3D1BD]">Official Certificate Generated</p>
          <p className="text-[11px] text-[#3E524B] dark:text-[#9BA6A3]">
            An official verifiable Certificate of Honour has been issued under your name.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {onViewCertificate && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewCertificate();
              }}
              className="btn-tactile min-h-[44px] flex-1 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Inspect Certificate</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile min-h-[44px] px-6 py-2 rounded-full bg-white/75 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-white/95 dark:border-white/15 text-[#171E26] dark:text-white font-semibold text-xs shadow-xs transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
