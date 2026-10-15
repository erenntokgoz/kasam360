/**
 * GlassInput — Apple HIG cam alan (AGENTS.md §4.2, §4.4)
 *
 * Özellikler:
 *   - Label + hata mesajı (alanın altında, kırmızı)
 *   - show/hide toggle (şifre için)
 *   - Cam fiziği (Tier A)
 *   - focus-visible halkası (klavye erişilebilirliği)
 *   - prefers-reduced-transparency → Tier C
 */

import React, { useState, useMemo } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface GlassInputProps {
  label?: string;
  error?: string;
  hint?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  /** Ek className */
  className?: string;
  /** Otomatik odak */
  autoFocus?: boolean;
  /** Klavye */
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  /** ARIA */
  'aria-label'?: string;
  /** ID — label ile eşleşir */
  id?: string;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      label,
      error,
      hint,
      type = 'text',
      placeholder,
      value,
      onChange,
      disabled = false,
      className = '',
      autoFocus,
      onKeyDown,
      'aria-label': ariaLabel,
      id,
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const inputType = useMemo(() => {
      if (type === 'password' && showPassword) return 'text';
      return type;
    }, [type, showPassword]);

    const inputId = useMemo(() => id || `glass-input-${Math.random().toString(36).slice(2, 9)}`, [id]);
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const hasError = Boolean(error);

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-caption-2 text-[var(--text-secondary)] ml-1 select-none"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            placeholder={placeholder}
            value={value}
            disabled={disabled}
            autoFocus={autoFocus}
            onChange={(e) => onChange?.(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={onKeyDown}
            aria-label={ariaLabel}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : hint ? hintId : undefined}
            className={`w-full h-11 px-4 rounded-xl bg-[var(--glass-regular)] border transition-all duration-[var(--duration-base)] ease-[var(--ease-default)] text-body text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
              hasError
                ? 'border-[var(--danger)] focus-visible:border-[var(--danger)]'
                : isFocused
                  ? 'border-[var(--brand)] focus-visible:border-[var(--brand)]'
                  : 'border-[var(--border)]'
            }`}
          />
          {type === 'password' && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--glass-thick)] transition-colors"
            >
              {showPassword ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        {hasError && (
          <p id={errorId} className="text-caption-1 text-[var(--danger)] ml-1">
            {error}
          </p>
        )}
        {!hasError && hint && (
          <p id={hintId} className="text-caption-1 text-[var(--text-tertiary)] ml-1">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';