import React from 'react';
export const BrandMark: React.FC<{size?: number}> = ({size = 160}) => (
  <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label="Namuru Iwatani emblem">
    <circle cx="80" cy="80" r="64" fill="none" stroke="currentColor" />
    <circle cx="80" cy="80" r="50" fill="none" stroke="currentColor" />
    <path d="M80 45 L88 72 L115 80 L88 88 L80 115 L72 88 L45 80 L72 72 Z" fill="currentColor" />
  </svg>
);
