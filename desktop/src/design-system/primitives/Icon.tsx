/**
 * Icon.tsx — İkon primitifi (AGENTS.md §3.2, §4.7)
 */

import React from 'react';
import { cn } from '@lib/cn';
import type { LucideIcon } from 'lucide-react';

export type IconSize = 'sm' | 'md' | 'lg';

const SIZE_PX: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  label?: string;
  className?: string;
}

export const Icon = React.forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { icon: IconComponent, size = 'md', label, className },
  ref
) {
  const px = SIZE_PX[size];
  return (
    <span
      ref={ref}
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <IconComponent size={px} strokeWidth={1.5} />
    </span>
  );
});