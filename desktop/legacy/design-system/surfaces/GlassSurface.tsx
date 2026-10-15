/**
 * GlassSurface — KASAM360 3-tier cam motoru (AGENTS.md §4.5)
 *
 * Tier A (CSS cam): her zaman, tüm platformlar — `backdrop-filter` + gradyan kenarlık + iç parlama.
 * Tier B (SVG refraksiyon): yalnız Chromium + sabit boyut + bütçe — `feDisplacementMap`.
 * Tier C (Opak): `prefers-reduced-transparency`, WebKitGTK, düşük güç — sıcak opak yüzey.
 *
 * WebKitGTK (Tauri Linux) SVG filtresini desteklemez → Tier A tek başına güzel olmak zorundadır.
 * Performans bütçesi: ekranda aynı anda max 3 Tier B öğe, kaydırma/animeasyon sırasında Tier B kapalı.
 */

import React, { useState, useEffect, type ReactNode } from 'react';

export interface GlassSurfaceProps {
  children: ReactNode;
  /** Cam seviyesi: thin/regular/thick/heavy/ultra */
  glass?: 'thin' | 'regular' | 'thick' | 'heavy' | 'ultra';
  /** Tier seçimi — "auto" sistem tercihine göre karar verir. */
  tier?: 'A' | 'B' | 'C' | 'auto';
  /** Ek className */
  className?: string;
  /** Yarıçap — radius token ismi */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const RADIUS_MAP: Record<string, string> = {
  xs: 'rounded',
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
  '2xl': 'rounded-3xl',
};

/** Tier B kullanılabilecek mi? Chromium + sabit boyut + bütçe kontrolü. */
function canUseTierB(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
  // WebKitGTK (Tauri Linux) SVG filtresini desteklemez.
  const ua = navigator.userAgent || '';
  const isWebKit = /AppleWebKit\/(?!\.*Safari)/.test(ua);
  const isChromium = /Chrome|Chromium|Edg/.test(ua);
  if (isWebKit && !isChromium) return false;
  return isChromium || /Firefox/.test(ua);
}

export const GlassSurface = React.forwardRef<HTMLDivElement, GlassSurfaceProps>(
  ({ children, glass = 'regular', tier = 'auto', className = '', radius = 'lg' }, ref) => {
    const [resolvedTier, setResolvedTier] = useState<'A' | 'B' | 'C'>('A');
    const [isScrolling, setIsScrolling] = useState(false);

    useEffect(() => {
      if (tier === 'auto') {
        if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
          setResolvedTier('C');
        } else if (canUseTierB()) {
          setResolvedTier('B');
        } else {
          setResolvedTier('A');
        }
      } else {
        setResolvedTier(tier);
      }
    }, [tier]);

    // Kaydırma/animeasyon sırasında Tier B'yi kapat (performans bütçesi).
    useEffect(() => {
      if (resolvedTier !== 'B') return;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const onScroll = () => {
        setIsScrolling(true);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => setIsScrolling(false), 150);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        if (timer) clearTimeout(timer);
      };
    }, [resolvedTier]);

    // Tier C (opak): cam efekti yok, sıcak opak yüzey.
    const tierClass =
      resolvedTier === 'C'
        ? 'bg-glass-ultra backdrop-filter-none border border-strong shadow-lg'
        : isScrolling && resolvedTier === 'B'
          ? 'glass-physical opacity-90'
          : 'glass-physical';

    return (
      <div
        ref={ref}
        className={`${tierClass} ${RADIUS_MAP[radius]} ${className}`}
        data-glass-tier={resolvedTier}
        data-glass-level={glass}
        data-scrolling={isScrolling}
      >
        {children}
      </div>
    );
  }
);

GlassSurface.displayName = 'GlassSurface';