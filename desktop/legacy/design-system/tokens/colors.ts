/**
 * colors.ts — KASAM360 Apple System Colors
 *
 * Neden ayrı dosya: AGENTS.md §4.2'deki dark/light paleti tek kaynaktır.
 * Yeni renk eklemek için buraya ve sonra AGENTS.md'ye yazmak zorundadır.
 * Kod içinde hex sabit yazmak (§3.2 "Sabit hex ekranlarda YASAK") bu dosyadan
 * dışarı aktarılan tokenlar üzerinden yapılır.
 */

/** Dark mode Apple system colors (AGENTS.md §4.2). */
export const darkColors = {
  bgBase: '#0B0C0E',
  bgSurface: '#16171A',
  bgElevated: '#1F2024',
  border: '#26272B',
  borderStrong: '#34353A',

  textPrimary: '#F5F5F7',
  textSecondary: 'rgba(245, 245, 247, 0.64)',
  textTertiary: 'rgba(245, 245, 247, 0.40)',
  textQuaternary: 'rgba(245, 245, 247, 0.24)',

  brand: '#0A84FF',
  brandHover: '#409CFF',

  success: '#30D158',
  warning: '#FF9F0A',
  danger: '#FF453A',
  info: '#64D2FF',
  purple: '#BF5AF2',
  pink: '#FF375F',
  yellow: '#FFD60A',
} as const;

/** Light mode Apple system colors (AGENTS.md §4.2). */
export const lightColors = {
  bgBase: '#FAFAFA',
  bgSurface: '#FFFFFF',
  bgElevated: '#F5F5F7',
  border: '#E5E5EA',
  borderStrong: '#D1D1D6',

  textPrimary: '#0A0B0F',
  textSecondary: 'rgba(10, 11, 15, 0.64)',
  textTertiary: 'rgba(10, 11, 15, 0.40)',
  textQuaternary: 'rgba(10, 11, 15, 0.24)',

  brand: '#007AFF',
  brandHover: '#0066CC',

  success: '#34C759',
  warning: '#FF9500',
  danger: '#FF3B30',
  info: '#32ADE6',
  purple: '#AF52DE',
  pink: '#FF2D55',
  yellow: '#FFCC00',
} as const;

/** CSS custom property isimleri — Tailwind `@theme` ve doğrudan `var()` erişimi için. */
export const colorTokenNames = {
  dark: {
    bgBase: '--bg-base',
    bgSurface: '--bg-surface',
    bgElevated: '--bg-elevated',
    border: '--border',
    borderStrong: '--border-strong',
    textPrimary: '--text-primary',
    textSecondary: '--text-secondary',
    textTertiary: '--text-tertiary',
    textQuaternary: '--text-quaternary',
    brand: '--brand',
    brandHover: '--brand-hover',
    success: '--success',
    warning: '--warning',
    danger: '--danger',
    info: '--info',
    purple: '--purple',
    pink: '--pink',
    yellow: '--yellow',
  },
  light: {
    bgBase: '--bg-base',
    bgSurface: '--bg-surface',
    bgElevated: '--bg-elevated',
    border: '--border',
    borderStrong: '--border-strong',
    textPrimary: '--text-primary',
    textSecondary: '--text-secondary',
    textTertiary: '--text-tertiary',
    textQuaternary: '--text-quaternary',
    brand: '--brand',
    brandHover: '--brand-hover',
    success: '--success',
    warning: '--warning',
    danger: '--danger',
    info: '--info',
    purple: '--purple',
    pink: '--pink',
    yellow: '--yellow',
  },
} as const;