import React, { useState } from 'react';
import type { AvailabilityStatus } from '../../types';
import { getDonorInitials } from '../../utils/designSystem';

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
  textClassName = 'text-xs',
  status,
}) => {
  const [failed, setFailed] = useState(false);

  const statusRing =
    status === 'available'
      ? 'ring-2 ring-[var(--accent-sage)]/70 ring-offset-1 ring-offset-[var(--bg-surface)]'
      : '';

  if (src && !failed) {
    return (
      <img
        src={src}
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
      className={`${className} ${textClassName} ${statusRing} flex items-center justify-center font-display font-bold tracking-tight select-none bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4D9DF] border border-[var(--border-subtle)]`}
    >
      {getDonorInitials(name)}
    </div>
  );
};
