/**
 * index.ts — Token katmanı barrel export
 *
 * Design-system tokenları buradan dışa aktarılır. Ekranlar ve primitifler
 * bu isimleri kullanır; kod içinde hex sabit yazmak yasaktır.
 */

export { darkColors, lightColors, colorTokenNames } from './colors';
export { fontWeights, typeScale, numericStyle, type TypeScaleKey } from './typography';
export { radius, type RadiusKey } from './radius';
export { glassLayers, type GlassLayer } from './glass';
export { durations, easings, type DurationKey, type EasingKey } from './motion';