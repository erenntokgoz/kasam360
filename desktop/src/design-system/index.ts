/**
 * index.ts — Design-system barrel export (AGENTS.md §6.3)
 */

export { Text, type TextProps, type TextVariant, type TextTone } from './primitives/Text';
export { VStack, HStack, type Gap } from './primitives/Stack';
export { Icon, type IconProps, type IconSize } from './primitives/Icon';
export { PageSkeleton } from './primitives/Skeleton';

export { LiquidGlass, type GlassLevel, type LiquidGlassProps } from './surfaces/LiquidGlass';
export { GlassModal, type GlassModalProps } from './surfaces/GlassModal';

export { AppleButton, type AppleButtonProps, type ButtonVariant, type ButtonSize } from './controls/AppleButton';
export { GlassInput, type GlassInputProps } from './controls/GlassInput';
export { GlassKeypad, type GlassKeypadProps } from './controls/GlassKeypad';
export { MoneyDisplay, type MoneyDisplayProps, type MoneyTone } from './controls/MoneyDisplay';

export { StatusBadge, type StatusBadgeProps, type BadgeTone } from './feedback/StatusBadge';