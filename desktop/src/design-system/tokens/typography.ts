/**
 * typography.ts — Tipografi tokenları (AGENTS.md §4.7)
 *
 * Sadece 400/500/600 ağırlık (700 YASAK).
 * Font: Geist Variable (SF Pro yerine — Tauri/Linux uyumlu).
 */

export const typography = {
  fontFamily: '"Geist Variable", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif',

  // Variant → [size, lineHeight, letterSpacing, fontWeight]
  variants: {
    title1:    { size: 28,  lineHeight: 1.15, letterSpacing: -0.02, weight: 600 },
    title2:    { size: 22,  lineHeight: 1.2,  letterSpacing: -0.01, weight: 600 },
    headline:  { size: 17,  lineHeight: 1.3,  letterSpacing: -0.02, weight: 600 },
    body:      { size: 17,  lineHeight: 1.45, letterSpacing: -0.01, weight: 400 },
    callout:   { size: 16,  lineHeight: 1.4,  letterSpacing: 0,    weight: 400 },
    subheadline:{ size: 15,  lineHeight: 1.4,  letterSpacing: 0,    weight: 400 },
    footnote:  { size: 13,  lineHeight: 1.4,  letterSpacing: 0,    weight: 400 },
    caption1:  { size: 12,  lineHeight: 1.35, letterSpacing: 0,    weight: 400 },
    caption2:  { size: 11,  lineHeight: 1.3,  letterSpacing: 0.01, weight: 500 },
  },
} as const;

export type TypographyVariant = keyof typeof typography.variants;