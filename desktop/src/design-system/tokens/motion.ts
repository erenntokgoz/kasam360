/**
 * motion.ts — Animasyon tokenları (AGENTS.md §4.7)
 *
 * 4 zaman: 100, 150, 250, 400ms.
 * 2 easing: default (Apple), snappy.
 */

export const motion = {
  duration: {
    fast: 100,
    base: 150,
    slow: 250,
    slower: 400,
  },
  easing: {
    // cubic-bezier(0.32, 0.72, 0, 1) — Apple default
    apple: 'cubic-bezier(0.32, 0.72, 0, 1)',
    // cubic-bezier(0.4, 0, 0.2, 1) — snappy
    snappy: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;