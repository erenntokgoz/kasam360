/**
 * typography.ts — SF Pro / Inter Tight tipografi tokenları (AGENTS.md §4.7)
 *
 * Kural: sadece 400, 500, 600 ağırlık (700 YASAK).
 * letter-spacing büyük başlıkça daralır, küçük metinçe açılır (Apple HIG).
 * Font: Geist Variable (mevcut projede @fontsource-variable/geist var).
 */

export const fontWeights = {
  regular: 400,
  medium: 500,
  semibold: 600,
} as const;

/** AGENTS.md §4.7 font boyutları — satır yüksekliği ve tracking ile birlikte. */
export const typeScale = {
  'title-1': { size: 28, weight: 600, tracking: -0.02, leading: 1.15 },
  'title-2': { size: 22, weight: 600, tracking: -0.01, leading: 1.2 },
  headline: { size: 17, weight: 600, tracking: -0.02, leading: 1.25 },
  body: { size: 17, weight: 400, tracking: -0.01, leading: 1.4 },
  callout: { size: 16, weight: 400, tracking: 0, leading: 1.35 },
  subheadline: { size: 15, weight: 400, tracking: 0, leading: 1.35 },
  footnote: { size: 13, weight: 400, tracking: 0, leading: 1.35 },
  'caption-1': { size: 12, weight: 400, tracking: 0, leading: 1.33 },
  'caption-2': { size: 11, weight: 500, tracking: 0.01, leading: 1.35 },
} as const;

export type TypeScaleKey = keyof typeof typeScale;

/** Sayısal gösterimler (fiyat, KDV, toplam) için tabular nums. */
export const numericStyle = { fontVariantNumeric: 'tabular-nums' } as const;