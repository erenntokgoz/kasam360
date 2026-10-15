/**
 * spacing.ts — Boşluk tokenları (AGENTS.md §4.7)
 *
 * 8pt ızgarası. Yalnız bu değerler kullanılır.
 */

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
} as const;

export type SpacingKey = keyof typeof spacing;