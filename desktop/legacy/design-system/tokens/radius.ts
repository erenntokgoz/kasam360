/**
 * radius.ts — Yalnızca izinli yarıçaplar (AGENTS.md §4.7)
 *
 * Değerler: 4, 8, 12, 16, 20, 24. Başka değer YASAK.
 * CSS token olarak `--radius-*` ismiyle sunulur.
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