/**
 * colors.ts — Renk paleti (AGENTS.md §4.2)
 *
 * Yalnız Apple System Colors kullanılır. Yeni renk eklemek istersen
 * önce AGENTS.md_UPDATE edilir — burada el ile değişiklik YASAK.
 *
 * Dark mode varsayılan; light mode data-theme="light" ile switch eder.
 */

export const colors = {
  dark: {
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

    glassThin: 'rgba(255, 255, 255, 0.03)',
    glassRegular: 'rgba(255, 255, 255, 0.05)',
    glassThick: 'rgba(255, 255, 255, 0.08)',
    glassHeavy: 'rgba(22, 23, 26, 0.68)',
    glassUltra: 'rgba(31, 32, 36, 0.85)',

    glassSpecularTop: 'rgba(255, 255, 255, 0.14)',
    glassSpecularBottom: 'rgba(255, 255, 255, 0.04)',
    glassRim: 'rgba(255, 255, 255, 0.14)',
  },
  light: {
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

    glassThin: 'rgba(255, 255, 255, 0.40)',
    glassRegular: 'rgba(255, 255, 255, 0.60)',
    glassThick: 'rgba(255, 255, 255, 0.75)',
    glassHeavy: 'rgba(255, 255, 255, 0.85)',
    glassUltra: 'rgba(255, 255, 255, 0.92)',

    glassSpecularTop: 'rgba(255, 255, 255, 0.75)',
    glassSpecularBottom: 'rgba(255, 255, 255, 0.15)',
    glassRim: 'rgba(255, 255, 255, 0.14)',
  },
} as const;

export type Theme = 'dark' | 'light';
export type ColorKey = keyof typeof colors.dark;