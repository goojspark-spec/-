import React from 'react';

export const KtngLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 112 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="KT&G"
  >
    {/* Geometric corporate emblem */}
    <rect x="0" y="4" width="24" height="24" rx="5" fill="#0066B3" />
    <path d="M5 10H19V13.2H13.6V22H10.4V13.2H5V10Z" fill="#FFFFFF" />
    <circle cx="19.5" cy="21.5" r="2.2" fill="#38BDF8" />
    {/* Wordmark */}
    <text
      x="32"
      y="22"
      fill="#0F172A"
      fontFamily="'Plus Jakarta Sans', 'Noto Sans KR', sans-serif"
      fontWeight="800"
      fontSize="18"
      letterSpacing="-0.03em"
    >
      KT
    </text>
    <text
      x="56"
      y="22"
      fill="#0066B3"
      fontFamily="'Plus Jakarta Sans', 'Noto Sans KR', sans-serif"
      fontWeight="800"
      fontSize="18"
    >
      &amp;
    </text>
    <text
      x="69"
      y="22"
      fill="#0F172A"
      fontFamily="'Plus Jakarta Sans', 'Noto Sans KR', sans-serif"
      fontWeight="800"
      fontSize="18"
      letterSpacing="-0.03em"
    >
      G
    </text>
  </svg>
);
