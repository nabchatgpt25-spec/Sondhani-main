import React, { useEffect } from 'react';
import { X, Award, Sparkles, FileCheck2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Achievement } from '../../types';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-xl text-center animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close achievement dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge reveal visual */}
        <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-[#761D32] flex items-center justify-center text-white shadow-sm">
          <Award className="w-10 h-10" />
        </div>

        {/* Milestone info */}
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold tracking-[0.1em] uppercase text-[#92621A] dark:text-[#FBBF24] mb-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Achievement Unlocked</span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202A29] dark:text-[#F4F2ED] tracking-tight mb-1">
          {achievement.name}
        </h2>
        <p className="text-xs font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] mb-3 uppercase tracking-wider tabular-nums">
          {achievement.threshold} Verified Donations
        </p>

        <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed max-w-xs mx-auto mb-5">
          {achievement.description}
        </p>

        <div className="p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-xs space-y-1 mb-6">
          <p className="font-semibold text-[#202A29] dark:text-[#F4F2ED]">Official Certificate Generated</p>
          <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
            An official verifiable Certificate of Honour has been issued under your name.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {onViewCertificate && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewCertificate();
              }}
              className="min-h-[42px] flex-1 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Inspect Certificate</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] font-semibold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
