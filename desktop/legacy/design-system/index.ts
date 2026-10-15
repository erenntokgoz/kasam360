/**
 * index.ts — Design-system barrel export
 *
 * Primitifler, yüzeyler, kontroller ve geri bildirim bileşenleri buradan dışa aktarılır.
 * Ekranlar bu isimleri kullanır; ham Tailwind ekranlarda kullanmak yasaktır (§6.4).
 */

export { GlassSurface, type GlassSurfaceProps } from './surfaces/GlassSurface';
export { BrandMark, type BrandMarkProps } from './primitives/BrandMark';
export { AppleButton, type AppleButtonProps } from './controls/AppleButton';
export { GlassInput, type GlassInputProps } from './controls/GlassInput';
export { DynamicIsland, type DynamicIslandProps } from './feedback/DynamicIsland';