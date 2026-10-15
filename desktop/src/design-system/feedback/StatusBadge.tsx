/**
 * StatusBadge.tsx — Durum rozeti (AGENTS.md §3.2, §4.2)
 */

import React from 'react';
import { cn } from '@lib/cn';
import type { LucideIcon } from 'lucide-react';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand';

export interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  icon?: LucideIcon;
  className?: string;
}

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: 'bg-glass-regular text-text-secondary border-border',
  success: 'bg-success/12 text-success border-success/25',
  warning: 'bg-warning/12 text-warning border-warning/25',
  danger: 'bg-danger/12 text-danger border-danger/25',
  info: 'bg-info/12 text-info border-info/25',
  brand: 'bg-brand/12 text-brand border-brand/25',
};

export const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(function StatusBadge(
  { children, tone = 'neutral', icon: IconComponent, className }, ref
) {
  return (
    <span ref={ref} className={cn('inline-flex items-center gap-1.5 rounded-xs border px-2.5 py-1', 'text-caption-2 font-medium', TONE_CLASS[tone], className)}>
      {IconComponent && <IconComponent size={12} strokeWidth={1.5} />}
      {children}
    </span>
  );
});