/**
 * BrandMark — KASAM360 tipografik marka (AGENTS.md §4.2)
 *
 * "KASAM360" — "KASAM" metin, "360" marka rengi.
 * Emoji YASAK, gradient YASAK (sadece renk farkı).
 * Lucide/Phosphor ikon YASAK (marka tipografiktir).
 */

import React from 'react';

export interface BrandMarkProps {
  /** Ek className */
  className?: string;
  /** Boyut */
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP: Record<string, string> = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-4xl',
};

export const BrandMark = React.forwardRef<HTMLSpanElement, BrandMarkProps>(
  ({ className = '', size = 'md' }, ref) => {
    return (
      <span
        ref={ref}
        className={`inline-flex items-baseline tracking-tight select-none ${SIZE_MAP[size]} ${className}`}
        aria-label="KASAM360"
      >
        <span className="text-[var(--text-primary)] font-semibold">KASAM</span>
        <span className="text-[var(--brand)] font-semibold">360</span>
      </span>
    );
  }
);

BrandMark.displayName = 'BrandMark';