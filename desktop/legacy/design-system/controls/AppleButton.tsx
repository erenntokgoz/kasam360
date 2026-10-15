/**
 * AppleButton — Apple HIG buton bileşeni (AGENTS.md §4.2, §4.7)
 *
 * Variant'lar:
 *   - primary: Yalnızca marka gradient (dikey 180°, açık→koyu) — tek izinli gradient.
 *   - ghost: Şeffaf, ince border.
 *   - loading: spinner + metin yerine "Yükleniyor" + alanlar kilitli.
 *
 * Kural: 700+ font-weight YASAK (sadece 400/500/600).
 * Kural: Turuncu buton YASAK (warning rengi #FF9F0A kullanılır).
 * Kural: Saf #000 / saf #FFF YASAK.
 */

import React, { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export interface AppleButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  /** Ek className */
  className?: string;
  /** Klavye odak */
  tabIndex?: number;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  /** ARIA */
  'aria-label'?: string;
}

const SIZE_MAP: Record<string, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-lg gap-1.5',
  md: 'h-11 px-5 text-base rounded-xl gap-2',
  lg: 'h-13 px-6 text-lg rounded-2xl gap-2.5',
};

export const AppleButton = React.forwardRef<HTMLButtonElement, AppleButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      className = '',
      onClick,
      type = 'button',
      tabIndex,
      'aria-label': ariaLabel,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const variantStyles: Record<string, string> = {
      // Primary: marka gradient (dikey 180°, açık→koyu) — tek izinli gradient.
      primary:
        'bg-gradient-to-b from-[var(--brand)] to-[var(--brand)]/85 hover:from-[var(--brand-hover)] hover:to-[var(--brand)]/80 text-white shadow-lg shadow-[var(--brand)]/25 active:scale-[0.97]',
      // Ghost: şeffaf, ince border, ikincil metin.
      ghost:
        'bg-transparent hover:bg-[var(--glass-regular)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] active:scale-[0.97]',
      // Secondary: yüzey opaklığı, ince border.
      secondary:
        'bg-[var(--glass-regular)] hover:bg-[var(--glass-thick)] text-[var(--text-primary)] border border-[var(--border)] active:scale-[0.97]',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        aria-busy={loading}
        className={`inline-flex items-center justify-center font-medium tracking-tight select-none transition-all duration-[var(--duration-base)] ease-[var(--ease-default)] gpu-accelerated disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${SIZE_MAP[size]} ${variantStyles[variant]} ${className}`}
        {...rest}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            <span>Yükleniyor</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

AppleButton.displayName = 'AppleButton';