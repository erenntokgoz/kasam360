/**
 * Text.tsx — Tipografi primitifi (AGENTS.md §4.7)
 */

import React from 'react';
import { cn } from '@lib/cn';

export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'quaternary';
export type TextVariant =
  | 'title1' | 'title2' | 'headline' | 'body' | 'callout'
  | 'subheadline' | 'footnote' | 'caption1' | 'caption2';

export interface TextProps {
  children: React.ReactNode;
  variant?: TextVariant;
  tone?: TextTone;
  numeric?: boolean;
  className?: string;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'div';
  role?: React.AriaRole;
  'aria-live'?: 'polite' | 'assertive' | 'off';
  id?: string;
}

const VARIANT_CLASS: Record<TextVariant, string> = {
  title1: 'text-title-1',
  title2: 'text-title-2',
  headline: 'text-headline',
  body: 'text-body',
  callout: 'text-callout',
  subheadline: 'text-subheadline',
  footnote: 'text-footnote',
  caption1: 'text-caption-1',
  caption2: 'text-caption-2',
};

const TONE_CLASS: Record<TextTone, string> = {
  primary: 'text-text-primary',
  secondary: 'text-text-secondary',
  tertiary: 'text-text-tertiary',
  quaternary: 'text-text-quaternary',
};

const HEADING_VARIANTS: ReadonlySet<TextVariant> = new Set(['title1', 'title2', 'headline']);

export const Text = React.forwardRef<HTMLElement, TextProps>(function Text(
  { children, variant = 'body', tone = 'primary', numeric = false, className, as, role, 'aria-live': ariaLive, id },
  ref
) {
  const defaultTag = HEADING_VARIANTS.has(variant)
    ? (variant === 'title1' ? 'h1' : variant === 'title2' ? 'h2' : 'h3')
    : 'p';
  const Tag = (as ?? defaultTag) as 'span';

  return (
    <Tag
      ref={ref as React.Ref<HTMLSpanElement>}
      className={cn(VARIANT_CLASS[variant], TONE_CLASS[tone], numeric && 'tnum', className)}
      role={role}
      aria-live={ariaLive}
      id={id}
    >
      {children}
    </Tag>
  );
});