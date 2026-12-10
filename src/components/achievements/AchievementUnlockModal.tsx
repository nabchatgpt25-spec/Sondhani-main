import React, { useEffect } from 'react';
import { X, Award, Sparkles, ArrowRight, FileCheck2 } from 'lucide-react';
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
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#EF4444', '#F59E0B', '#10B981', '#FFFFFF'],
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[#0F1420] border border-amber-500/40 p-6 sm:p-8 shadow-2xl shadow-amber-950/40 text-center animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge reveal visual */}
        <div className="relative w-24 h-24 mx-auto mb-5">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/40 to-yellow-300/40 blur-xl animate-pulse" />
          <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 flex items-center justify-center text-neutral-950 shadow-2xl ring-4 ring-amber-400/30">
            <Award className="w-12 h-12" />
          </div>
        </div>

        {/* Milestone info */}
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-600/40 text-xs font-black tracking-widest uppercase text-amber-300 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ACHIEVEMENT UNLOCKED</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-1">
          {achievement.name}
        </h2>
        <p className="text-sm font-bold text-red-400 mb-3">
          {achievement.threshold} VERIFIED DONATIONS
        </p>

        <p className="text-xs text-neutral-300 leading-relaxed max-w-xs mx-auto mb-6">
          {achievement.description}
        </p>

        <div className="p-3.5 rounded-2xl bg-neutral-950/60 border border-white/5 text-xs text-neutral-400 space-y-1 mb-6">
          <p className="font-semibold text-neutral-200">Official Certificate Generated</p>
          <p className="text-[11px]">
            An official verifiable Certificate of Honour has been issued under your name.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {onViewCertificate && (
            <button
              onClick={() => {
                onClose();
                onViewCertificate();
              }}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 text-neutral-950 font-black text-xs shadow-lg shadow-amber-900/40 flex items-center justify-center gap-1.5 transition-all"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Inspect Certificate</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-5 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
