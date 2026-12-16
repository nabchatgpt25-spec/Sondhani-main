import { useEffect } from 'react';

let activeLockCount = 0;
let previousOverflow = '';

/**
 * Ref-counted body scroll lock for modals and drawers.
 * Safe when multiple modals stack (e.g. a confirmation modal inside a detail dialog).
 */
export function useModalScrollLock(isOpen: boolean): void {
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    if (activeLockCount === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [isOpen]);
}
