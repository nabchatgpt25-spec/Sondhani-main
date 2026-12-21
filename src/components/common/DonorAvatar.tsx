import React, { useEffect, useState } from 'react';
import type { AvailabilityStatus } from '../../types';
import { SONDHANI_LOGO_URL } from './SondhaniLogo';

interface DonorAvatarProps {
  src?: string | null;
  name: string;
  className?: string;
  textClassName?: string;
  status?: AvailabilityStatus;
}

export const DonorAvatar: React.FC<DonorAvatarProps> = ({
  src,
  name,
  className = 'w-11 h-11 rounded-[var(--radius-card)]',
  status,
}) => {
  const trimmedSrc = typeof src === 'string' ? src.trim() : '';
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [trimmedSrc]);

  const statusRing =
    status === 'available'
      ? 'ring-2 ring-[var(--accent-sage)]/70 ring-offset-1 ring-offset-[var(--bg-surface)]'
      : '';

  if (trimmedSrc && !failed) {
    return (
      <img
        src={trimmedSrc}
        alt={name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} ${statusRing} object-cover bg-[var(--bg-inset)] border border-[var(--border-subtle)]`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${className} ${statusRing} inline-flex items-center justify-center overflow-hidden select-none bg-white border border-[#761D32]/15 dark:border-white/25 p-[2px]`}
    >
      <img
        src={SONDHANI_LOGO_URL}
        alt={`${name} — Sondhani default avatar`}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
};
