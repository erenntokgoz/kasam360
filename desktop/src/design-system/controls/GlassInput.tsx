/**
 * GlassInput.tsx — Cam giriş alanı (AGENTS.md §4)
 */

import React from 'react';
import { cn } from '@lib/cn';

export interface GlassInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string;
  error?: string;
  trailing?: React.ReactNode;
  wrapperClassName?: string;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  { label, error, trailing, wrapperClassName, id, ...rest },
  ref
) {
  const inputId = id ?? `gi-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const errorId = `${inputId}-error`;

  return (
    <div className={cn('flex flex-col gap-2', wrapperClassName)}>
      <label htmlFor={inputId} className="text-footnote text-text-secondary">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-12 w-full rounded-md border bg-glass-regular px-4 text-body text-text-primary',
            'placeholder:text-text-quaternary',
            'transition-colors duration-150 ease-apple',
            error ? 'border-danger' : 'border-border focus:border-brand',
            trailing && 'pr-12'
          )}
          {...rest}
        />
        {trailing && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary">
            {trailing}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-caption-1 text-danger">
          {error}
        </p>
      )}
    </div>
  );
});