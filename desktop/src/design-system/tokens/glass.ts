/**
 * glass.ts — Cam katmanları (AGENTS.md §4.3, §4.4)
 *
 * 5 seviye: thin, regular, thick, heavy, ultra.
 * Cam fiziği (gölge/kenar parlama) glass-physical class'ında index.css'tedir.
 */

export const glassLevels = {
  thin: 'rgba(255, 255, 255, 0.03)',
  regular: 'rgba(255, 255, 255, 0.05)',
  thick: 'rgba(255, 255, 255, 0.08)',
  heavy: 'rgba(22, 23, 26, 0.68)',
  ultra: 'rgba(31, 32, 36, 0.85)',
} as const;

export const glassLevelsLight = {
  thin: 'rgba(255, 255, 255, 0.40)',
  regular: 'rgba(255, 255, 255, 0.60)',
  thick: 'rgba(255, 255, 255, 0.75)',
  heavy: 'rgba(255, 255, 255, 0.85)',
  ultra: 'rgba(255, 255, 255, 0.92)',
} as const;

export type GlassLevel = keyof typeof glassLevels;