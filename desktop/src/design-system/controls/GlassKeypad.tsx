/**
 * GlassKeypad.tsx — Sayısal tuş takımı (AGENTS.md §5.6 PIN akışı)
 */

import { Delete } from 'lucide-react';
import { cn } from '@lib/cn';
import { Icon } from '../primitives/Icon';

export interface GlassKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onClear?: () => void;
  disabled?: boolean;
  className?: string;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function GlassKeypad({
  onDigit, onBackspace, onClear, disabled = false, className,
}: GlassKeypadProps): JSX.Element {
  const keyClass = cn(
    'flex h-14 items-center justify-center rounded-md text-headline text-text-primary',
    'glass-physical glass-bg-regular select-none',
    'transition-[background-color] duration-100 ease-apple',
    'active:glass-bg-thick disabled:opacity-40 disabled:pointer-events-none'
  );

  return (
    <div className={cn('grid grid-cols-3 gap-3', className)} role="group" aria-label="Sayı tuş takımı">
      {KEYS.map((key) => (
        <button key={key} type="button" className={keyClass} disabled={disabled} onClick={() => onDigit(key)} aria-label={key}>
          <span className="tnum">{key}</span>
        </button>
      ))}
      {onClear ? (
        <button type="button" className={cn(keyClass, 'text-caption-1 text-text-secondary')} disabled={disabled} onClick={onClear} aria-label="Temizle">
          Temizle
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
      <button type="button" className={keyClass} disabled={disabled} onClick={() => onDigit('0')} aria-label="0">
        <span className="tnum">0</span>
      </button>
      <button type="button" className={keyClass} disabled={disabled} onClick={onBackspace} aria-label="Sil">
        <Icon icon={Delete} />
      </button>
    </div>
  );
}