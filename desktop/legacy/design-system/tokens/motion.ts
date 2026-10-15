/**
 * motion.ts — Animasyon süresi ve easing'ler (AGENTS.md §4.7)
 *
 * Süreler: 100, 150, 250, 400ms.
 * Easing'ler: default (yumuşak出入) ve snappy (çevik).
 * prefers-reduced-motion destekli kullanımda 0ms'e düşer.
 */

export const durations = {
  fast: 100,
  base: 150,
  slow: 250,
  slower: 400,
} as const;

export const easings = {
  default: 'cubic-bezier(0.32, 0.72, 0, 1)',
  snappy: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export type DurationKey = keyof typeof durations;
export type EasingKey = keyof typeof easings;