/**
 * MoneyDisplay.tsx — Para gösterimi (AGENTS.md §2, §4.7)
 */

import React from 'react';
import { cn } from '@lib/cn';
import { formatMoney, formatAmount } from '@lib/format';
import { Text, type TextVariant, type TextTone } from '../primitives/Text';

export type MoneyTone = 'default' | 'success' | 'danger' | 'warning' | 'muted';

const TONE_MAP: Record<MoneyTone, TextTone> = {
  default: 'primary', success: 'primary', danger: 'primary', warning: 'primary', muted: 'secondary',
};

const COLOR_MAP: Partial<Record<MoneyTone, string>> = {
  success: 'text-success', danger: 'text-danger', warning: 'text-warning', muted: 'text-text-secondary',
};

export interface MoneyDisplayProps {
  cents: number;
  variant?: TextVariant;
  tone?: MoneyTone;
  bare?: boolean;
  className?: string;
}

export const MoneyDisplay = React.forwardRef<HTMLSpanElement, MoneyDisplayProps>(function MoneyDisplay(
  { cents, variant = 'body', tone = 'default', bare = false, className }, ref
) {
  const formatted = bare ? formatAmount(cents) : formatMoney(cents);
  return (
    <Text ref={ref as React.Ref<HTMLElement>} as="span" variant={variant} tone={TONE_MAP[tone]} numeric className={cn(COLOR_MAP[tone], className)}>
      {formatted}
    </Text>
  );
});