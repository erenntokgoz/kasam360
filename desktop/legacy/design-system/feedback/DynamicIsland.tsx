/**
 * DynamicIsland — Toast kabuğu (içerik boş) (AGENTS.md §4.2)
 *
 * Kullanıcı toast içeriği buraya vermez; bu bileşen yalnızca kabuğu sağlar.
 * İçerik `services/feedback/toaster.ts` üzerinden enjekte edilir.
 *
 * Apple Dynamic Island tarzı: merkezi, yuvarlak, cam, expandable.
 * prefers-reduced-motion → animasyon 0ms.
 */

import React, { useState, useEffect, type ReactNode } from 'react';

export interface DynamicIslandProps {
  children?: ReactNode;
  visible?: boolean;
  /** Ek className */
  className?: string;
}

export const DynamicIsland = React.forwardRef<HTMLDivElement, DynamicIslandProps>(
  ({ children, visible = true, className = '' }, ref) => {
    const [expanded, setExpanded] = useState(false);

    // 4 saniye sonra expand kapandı (sadece içeriğ varsa)
    useEffect(() => {
      if (!children) return;
      setExpanded(true);
      const timer = setTimeout(() => setExpanded(false), 4000);
      return () => clearTimeout(timer);
    }, [children]);

    if (!visible) return null;

    return (
      <div
        ref={ref}
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-[100] flex items-center justify-center transition-all duration-[var(--duration-slow)] ease-[var(--ease-default)] ${
          expanded ? 'w-[280px] px-4 py-2.5' : 'w-[120px] px-3 py-2'
        } ${className}`}
        role="status"
        aria-live="polite"
      >
        <div
          className={`relative overflow-hidden rounded-[20px] glass-physical transition-all duration-[var(--duration-slow)] ease-[var(--ease-default)] ${
            expanded ? 'min-h-[44px]' : 'min-h-[32px]'
          }`}
        >
          <div className="flex items-center gap-2.5 px-1">
            {children}
          </div>
        </div>
      </div>
    );
  }
);

DynamicIsland.displayName = 'DynamicIsland';