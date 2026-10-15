/**
 * radius.ts — Yarıçap tokenları (AGENTS.md §4.7)
 *
 * Yalnız bu 6 değer kullanılır: 4, 8, 12, 16, 20, 24.
 * Başka değer YASAK.
 */

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
} as const;

export type RadiusKey = keyof typeof radius;