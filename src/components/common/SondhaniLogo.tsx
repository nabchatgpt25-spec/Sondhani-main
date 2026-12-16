import React from 'react';

export const SONDHANI_LOGO_URL =
  '/assets/aistudio/298939978_5600812753282462_3981720247771120406_n_d163f7dd.jpg';

interface SondhaniLogoProps {
  className?: string;
  rounded?: string;
  alt?: string;
}

export const SondhaniLogo: React.FC<SondhaniLogoProps> = ({
  className = 'w-9 h-9',
  rounded = 'rounded-xl',
  alt = 'Sondhani SZMC Official Logo',
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden bg-white border border-[#761D32]/15 dark:border-white/25 p-[2px] shrink-0 shadow-[0_2px_8px_-2px_rgba(118,29,50,0.22)] ${rounded} ${className}`}
    >
      <img
        src={SONDHANI_LOGO_URL}
        alt={alt}
        draggable={false}
        loading="eager"
        className="w-full h-full object-contain select-none"
      />
    </span>
  );
};
