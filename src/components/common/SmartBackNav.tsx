import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface SubpageBackBarProps {
  visible: boolean;
  label: string;
  isOverlayAction?: boolean;
  variant?: 'default' | 'overlay_dark' | 'atmospheric';
  onBack: () => void;
  className?: string;
}

/**
 * Clean contextual Back button rendered inside subpages on tablet/desktop
 * (hidden automatically when on Home with no open overlay).
 */
export const SubpageBackBar: React.FC<SubpageBackBarProps> = ({
  visible,
  label,
  isOverlayAction = false,
  variant = 'default',
  onBack,
  className = '',
}) => {
  if (!visible) return null;

  const accessibleText = isOverlayAction ? label : `Back to ${label}`;
  const displayText = isOverlayAction ? label : label;

  const surfaceClass =
    variant === 'overlay_dark'
      ? 'bg-[#1A050C]/68 hover:bg-[#1A050C]/88 text-white border border-white/22 shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-md'
      : variant === 'atmospheric'
      ? 'bg-white/82 hover:bg-white text-[#1E1419] hover:text-[#B91026] dark:bg-[#16121A]/82 dark:hover:bg-[#1E1824] dark:text-[#F5EDF1] dark:hover:text-[#FF8DA6] border border-white/90 dark:border-white/14 shadow-[0_6px_18px_-8px_rgba(128,20,44,0.22)] backdrop-blur-xl'
      : 'bg-white/90 hover:bg-white text-[#23202E] hover:text-[#B91026] dark:bg-[#19151E]/90 dark:hover:bg-[#231D2A] dark:text-[#F2EAF0] dark:hover:text-[#FF8DA6] border border-[#E6E0E3] dark:border-white/12 shadow-[0_4px_14px_-6px_rgba(15,10,20,0.14)] backdrop-blur-md';

  const buttonNode = (
    <button
      type="button"
      onClick={onBack}
      aria-label={accessibleText}
      className={`group inline-flex items-center gap-2 min-h-[40px] max-w-[260px] px-4 py-2 rounded-full text-[13px] font-semibold transition-[background-color,color,transform,box-shadow] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91026] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer motion-reduce:transition-none ${surfaceClass}`}
    >
      <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 ease-out group-hover:-translate-x-0.5 motion-reduce:transform-none" />
      <span className="truncate">{displayText}</span>
    </button>
  );

  if (variant === 'overlay_dark') {
    return <div className={`hidden lg:flex items-center ${className}`}>{buttonNode}</div>;
  }

  return (
    <div
      className={`hidden lg:block w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-0.5 relative z-20 ${className}`}
    >
      {buttonNode}
    </div>
  );
};

interface MobileBackChipProps {
  visible: boolean;
  label: string;
  isOverlayAction?: boolean;
  onBack: () => void;
}

/**
 * Floating thumb-zone smart Back chip positioned cleanly above MobileNav
 * so the existing 5-slot bottom dock remains uncrowded.
 * Recedes subtly during fast downward scrolling and reappears immediately
 * on upward scroll, scroll stop, or when a modal opens.
 */
export const MobileBackChip: React.FC<MobileBackChipProps> = ({
  visible,
  label,
  isOverlayAction = false,
  onBack,
}) => {
  const [receded, setReceded] = useState(false);
  const lastYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!visible || isOverlayAction) {
      setReceded(false);
      return;
    }

    lastYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;

    const handleScroll = () => {
      const y = window.scrollY;
      const delta = y - lastYRef.current;
      lastYRef.current = y;

      if (delta > 14 && y > 140) {
        setReceded(true);
      } else if (delta < -6 || y <= 80) {
        setReceded(false);
      }

      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        setReceded(false);
      }, 650);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [visible, isOverlayAction]);

  const accessibleText = isOverlayAction ? label : `Back to ${label}`;
  const bottomOffsetClass = isOverlayAction
    ? 'bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60]'
    : 'bottom-[calc(82px+env(safe-area-inset-bottom))] z-40';

  return (
    <div
      aria-hidden={!visible}
      className={`lg:hidden fixed left-3.5 pointer-events-none transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${bottomOffsetClass} ${
        visible
          ? receded
            ? 'opacity-35 translate-y-2'
            : 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-3'
      }`}
    >
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        disabled={!visible}
        onClick={onBack}
        aria-label={accessibleText}
        className={`group inline-flex items-center gap-1.5 min-h-[44px] max-w-[208px] px-3.5 py-2 rounded-full text-[12.5px] font-semibold border backdrop-blur-2xl backdrop-saturate-150 transition-[transform,background-color,color] duration-150 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91026] whitespace-nowrap cursor-pointer motion-reduce:transition-none ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        } ${
          isOverlayAction
            ? 'bg-[#171219]/92 text-white border-white/20 shadow-[0_12px_28px_-8px_rgba(0,0,0,0.52)] hover:bg-[#231926]'
            : 'bg-white/92 dark:bg-[#141922]/94 text-[#1E1419] dark:text-[#F4EDF1] border-white/95 dark:border-white/15 shadow-[0_12px_28px_-10px_rgba(121,26,53,0.34),0_4px_12px_rgba(15,23,42,0.1)] hover:text-[#B91026] dark:hover:text-[#FF8DA6]'
        }`}
      >
        <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 ease-out group-active:-translate-x-0.5 motion-reduce:transform-none" />
        <span className="truncate">{label}</span>
      </button>
    </div>
  );
};
