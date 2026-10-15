/**
 * featureFlags.ts — 11 modül bayrağı (AGENTS.md §8)
 */
import type { AppView } from './rbac';

export const FEATURE_FLAGS = [
  'feat_kds', 'feat_qr_menu', 'feat_delivery', 'feat_caller_id',
  'feat_table_order', 'feat_seat_split', 'feat_recipe_bom',
  'feat_dynamic_pricing', 'feat_ledger_cari', 'feat_multi_branch', 'feat_loss_radar',
] as const;

export type FeatureFlag = (typeof FEATURE_FLAGS)[number];

export const DEFAULT_FLAGS: Readonly<Record<FeatureFlag, boolean>> = {
  feat_kds: true, feat_qr_menu: true, feat_delivery: false, feat_caller_id: false,
  feat_table_order: true, feat_seat_split: false, feat_recipe_bom: true,
  feat_dynamic_pricing: false, feat_ledger_cari: true, feat_multi_branch: false, feat_loss_radar: true,
};

const VIEW_FLAGS: Readonly<Partial<Record<AppView, FeatureFlag>>> = {
  KDS: 'feat_kds',
  END_OF_DAY: 'feat_ledger_cari',
};

export type FlagOverrides = Partial<Record<FeatureFlag, boolean>>;

export function isFlagEnabled(flag: FeatureFlag, overrides?: FlagOverrides): boolean {
  return overrides?.[flag] ?? DEFAULT_FLAGS[flag];
}

export function isViewFlagEnabled(view: AppView, overrides?: FlagOverrides): boolean {
  const flag = VIEW_FLAGS[view];
  if (!flag) return true;
  return isFlagEnabled(flag, overrides);
}