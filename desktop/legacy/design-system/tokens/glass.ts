/**
 * glass.ts — 5 seviyeli cam katmanları (AGENTS.md §4.3)
 *
 * Dark ve light modda aynı isimlerle, farklı opaklık/arlık değerleri.
 * Cam fiziği (§4.4) bu dosyada değil, `GlassSurface` bileşeninde uygulanır;
 * burada yalnızca arka plan rengi tokenları tutulur.
 */

export const glassLayers = {
  dark: {
    thin: 'rgba(255, 255, 255, 0.03)',
    regular: 'rgba(255, 255, 255, 0.05)',
    thick: 'rgba(255, 255, 255, 0.08)',
    heavy: 'rgba(22, 23, 26, 0.68)',
    ultra: 'rgba(31, 32, 36, 0.85)',
  },
  light: {
    thin: 'rgba(255, 255, 255, 0.40)',
    regular: 'rgba(255, 255, 255, 0.60)',
    thick: 'rgba(255, 255, 255, 0.75)',
    heavy: 'rgba(255, 255, 255, 0.85)',
    ultra: 'rgba(255, 255, 255, 0.92)',
  },
} as const;

export type GlassLayer = 'thin' | 'regular' | 'thick' | 'heavy' | 'ultra';