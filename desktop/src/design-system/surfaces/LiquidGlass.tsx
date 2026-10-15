/**
 * LiquidGlass.tsx — Apple Liquid Glass cam motoru (AGENTS.md §4.4, §4.5)
 */

import React, { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '@lib/cn';

export type GlassLevel = 'thin' | 'regular' | 'thick' | 'heavy' | 'ultra';

export interface LiquidGlassProps {
  children: ReactNode;
  level?: GlassLevel;
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  scale?: number;
  blur?: number;
  allowRefraction?: boolean;
  className?: string;
  padding?: string;
  role?: 'button' | 'link' | 'group';
  tabIndex?: number;
  ariaLabel?: string;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void;
}

let activeTierBCount = 0;
const MAX_TIER_B = 3;

function supportsSvgFilter(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Chrome|Chromium|Edg/.test(ua) && !/Firefox/.test(ua);
}

function prefersReducedTransparency(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
}

function buildDisplacementMap(width: number, height: number, radius: number): string {
  const blur = Math.max(5, Math.round(radius * 0.35));
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'>
  <defs>
    <linearGradient id='gx' x1='0%' y1='0%' x2='100%' y2='0%'>
      <stop offset='0%' stop-color='#808080'/><stop offset='100%' stop-color='#ff8080'/>
    </linearGradient>
    <linearGradient id='gy' x1='0%' y1='0%' x2='0%' y2='100%'>
      <stop offset='0%' stop-color='#808080'/><stop offset='100%' stop-color='#80ff80'/>
    </linearGradient>
    <filter id='b'><feGaussianBlur stdDeviation='${blur}'/></filter>
  </defs>
  <rect width='${width}' height='${height}' rx='${radius}' fill='#808080'/>
  <rect width='${width}' height='${height}' rx='${radius}' fill='url(#gx)' filter='url(#b)' opacity='0.5'/>
  <rect width='${width}' height='${height}' rx='${radius}' fill='url(#gy)' filter='url(#b)' opacity='0.5'/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const RADIUS_CLASS: Record<NonNullable<LiquidGlassProps['radius']>, string> = {
  xs: 'rounded-xs', sm: 'rounded-sm', md: 'rounded-md',
  lg: 'rounded-lg', xl: 'rounded-xl', '2xl': 'rounded-2xl',
};

export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(function LiquidGlass(
  {
    children, level = 'regular', radius = 'lg', scale = -35, blur = 16,
    allowRefraction = true, className, padding = 'p-5', role, tabIndex,
    ariaLabel, onClick, onKeyDown,
  },
  ref
) {
  const filterId = `lg-${useId().replace(/:/g, '')}`;
  const [tier, setTier] = useState<'A' | 'B' | 'C'>('A');
  const [size, setSize] = useState({ width: 400, height: 200 });
  const elRef = useRef<HTMLDivElement | null>(null);
  const holdsTierBRef = useRef(false);

  useEffect(() => {
    if (prefersReducedTransparency()) { setTier('C'); return; }
    if (allowRefraction && supportsSvgFilter() && activeTierBCount < MAX_TIER_B) {
      setTier('B');
      activeTierBCount += 1;
      holdsTierBRef.current = true;
    } else {
      setTier('A');
    }
    return () => {
      if (holdsTierBRef.current) { activeTierBCount -= 1; holdsTierBRef.current = false; }
    };
  }, [allowRefraction]);

  useEffect(() => {
    if (tier !== 'B') return;
    const el = elRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width, height } = entry.contentRect;
        setSize({ width: Math.round(width) || 1, height: Math.round(height) || 1 });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [tier]);

  const mapHref = useMemo(
    () => (tier === 'B' ? buildDisplacementMap(size.width, size.height, 24) : ''),
    [tier, size.width, size.height]
  );

  if (tier === 'C') {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-bg-elevated border border-border-strong shadow-md',
          RADIUS_CLASS[radius], padding, className
        )}
      >
        {children}
      </div>
    );
  }

  const backdropValue =
    tier === 'B'
      ? `blur(${blur}px) url(#${filterId}) saturate(180%) brightness(1.05)`
      : 'blur(40px) saturate(180%)';

  return (
    <>
      {tier === 'B' && (
        <svg width="0" height="0" style={{ position: 'absolute', overflow: 'hidden' }} aria-hidden="true">
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feImage result="dispMap" x="0" y="0" width={size.width} height={size.height} preserveAspectRatio="none" href={mapHref} />
              <feDisplacementMap in="SourceGraphic" in2="dispMap" scale={scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      )}

      <div
        ref={(node) => {
          elRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn('relative overflow-hidden glass-physical', RADIUS_CLASS[radius], className)}
        data-glass-tier={tier}
        data-glass-level={level}
        role={role}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <div
          aria-hidden="true"
          className={cn('absolute inset-0', `glass-bg-${level}`)}
          style={{
            backdropFilter: backdropValue,
            WebkitBackdropFilter: backdropValue,
            isolation: 'isolate',
          }}
        />
        <div className={cn('relative z-10', padding)}>{children}</div>
      </div>
    </>
  );
});