import React from 'react';

export function VaultArrow({
  className = '',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ width: '52%', height: '52%', ...style }}
      aria-hidden="true"
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

export function HeroLayersIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 75 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nw-grad-butter" x1="2" y1="44" x2="73" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbf3b8" />
          <stop offset="100%" stopColor="#efdc84" />
        </linearGradient>
        <linearGradient id="nw-grad-indigo" x1="2" y1="28" x2="73" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8c87ec" />
          <stop offset="100%" stopColor="#6b66d4" />
        </linearGradient>
        <linearGradient id="nw-grad-lilac" x1="2" y1="8" x2="73" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c4c1fb" />
          <stop offset="100%" stopColor="#9e99f0" />
        </linearGradient>
      </defs>

      {/* Bottom slab (butter) */}
      <path d="M2 58 L37.5 72 L73 58 L73 63 L37.5 77 L2 63 Z" fill="#e2cd6c" />
      <polygon points="37.5,44 73,58 37.5,72 2,58" fill="url(#nw-grad-butter)" />

      {/* Middle slab (indigo) */}
      <path d="M2 42 L37.5 56 L73 42 L73 47 L37.5 61 L2 47 Z" fill="#5b56c2" />
      <polygon points="37.5,28 73,42 37.5,56 2,42" fill="url(#nw-grad-indigo)" />

      {/* Top slab (lilac) */}
      <path d="M2 22 L37.5 36 L73 22 L73 27 L37.5 41 L2 27 Z" fill="#8a85e6" />
      <polygon points="37.5,8 73,22 37.5,36 2,22" fill="url(#nw-grad-lilac)" />
    </svg>
  );
}

export function PartnerLogoMark({ kind }: { kind: string }) {
  const strokeColor = '#eceaf4';
  switch (kind) {
    case 'erp':
      return (
        <svg viewBox="0 0 44 44" fill="none" className="w-[calc(44*var(--u))] max-md:w-[calc(28*var(--u))] h-auto shrink-0" aria-hidden="true">
          <path d="M21 5L9 24h10l-3 15 15-21H20l1-13z" fill={strokeColor} />
          <path d="M31 11L23 23h7l-2 10 9-13h-6l0-9z" fill={strokeColor} opacity="0.75" />
        </svg>
      );
    case 'hms':
      return (
        <svg viewBox="0 0 44 44" fill="none" className="w-[calc(44*var(--u))] max-md:w-[calc(28*var(--u))] h-auto shrink-0" aria-hidden="true">
          <path
            d="M32 12A14 14 0 1 0 32 32"
            stroke={strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M27.5 16.5A8 8 0 1 0 27.5 27.5"
            stroke={strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'billing':
      return (
        <svg viewBox="0 0 44 44" fill="none" className="w-[calc(44*var(--u))] max-md:w-[calc(28*var(--u))] h-auto shrink-0" aria-hidden="true">
          <circle cx="22" cy="10" r="8" fill={strokeColor} />
          <circle cx="22" cy="34" r="8" fill={strokeColor} />
          <circle cx="10" cy="22" r="8" fill={strokeColor} />
          <circle cx="34" cy="22" r="8" fill={strokeColor} />
          <rect x="17" y="17" width="10" height="10" fill={strokeColor} />
        </svg>
      );
    case 'cricket-auction':
      return (
        <svg viewBox="0 0 44 44" fill="none" className="w-[calc(44*var(--u))] max-md:w-[calc(28*var(--u))] h-auto shrink-0" aria-hidden="true">
          <path d="M22 6L6 38h10l6-12 6 12h10L22 6z" fill={strokeColor} />
          <path d="M22 21l-5 11h10l-5-11z" fill={strokeColor} opacity="0.7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 44 44" fill="none" className="w-[calc(44*var(--u))] max-md:w-[calc(28*var(--u))] h-auto shrink-0" aria-hidden="true">
          <polygon
            points="22,5 37,13.5 37,30.5 22,39 7,30.5 7,13.5"
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="22" r="5" fill={strokeColor} />
        </svg>
      );
  }
}
