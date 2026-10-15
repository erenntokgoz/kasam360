/**
 * AppleButton.tsx — Buton kontrolü (AGENTS.md §3.2, §4)
 */

import React from 'react';
import { cn } from '@lib/cn';
import type { LucideIcon } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AppleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  busy?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    'text-white bg-gradient-to-b from-brand to-brand-hover shadow-md hover:brightness-110 active:brightness-95',
  secondary:
    'text-text-primary glass-physical glass-bg-regular hover:glass-bg-thick active:glass-bg-thin',
  ghost: 'text-text-secondary hover:text-text-primary hover:bg-glass-thin active:bg-glass-regular',
  danger: 'text-white bg-danger shadow-md hover:brightness-110 active:brightness-95',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-footnote gap-2 rounded-sm',
  md: 'h-12 px-5 text-subheadline gap-2 rounded-md',
  lg: 'h-14 px-6 text-body gap-2.5 rounded-md',
};

export const AppleButton = React.forwardRef<HTMLButtonElement, AppleButtonProps>(function AppleButton(
  { variant = 'secondary', size = 'md', icon: IconComponent, busy = false, fullWidth = false, className, children, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || busy}
      className={cn(
        'inline-flex items-center justify-center font-medium select-none',
        'transition-[filter,background-color] duration-150 ease-apple',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANT_CLASS[variant], SIZE_CLASS[size],
        fullWidth && 'w-full', className
      )}
      {...rest}
    >
      {IconComponent && <IconComponent size={size === 'lg' ? 20 : 16} strokeWidth={1.5} />}
      {children}
    </button>
  );
});