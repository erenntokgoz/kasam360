/**
 * rbac.ts — Rol yetki matrisi (AGENTS.md §7)
 */
export const ROLES = ['MASTER', 'OWNER', 'MANAGER', 'CASHIER', 'WAITER', 'KITCHEN'] as const;
export type Role = (typeof ROLES)[number];

export type AppView =
  | 'FLOOR' | 'POS' | 'KDS' | 'CASHIER' | 'END_OF_DAY'
  | 'OWNER_DASHBOARD' | 'MANAGEMENT' | 'PLATFORM';

export const CAPABILITIES = {
  platformManage: 'Platform Yönetimi',
  tenantManage: 'Tenant Ekle/Sil',
  featureFlags: 'Feature Flags',
  branchManage: 'Şube Ekle/Sil',
  menuPricing: 'Menü Fiyatı',
  staffManage: 'Personel Yönetimi',
  ledgerAccess: 'Hesap Defteri',
  reportsAccess: 'Raporlar',
  tableOpen: 'Masa Açma',
  paymentTake: 'Ödeme Alma',
  shiftManage: 'Vardiya Aç/Kapa',
  voidApprove: 'Void Onaylama',
  discountApprove: 'İndirim Onaylama',
  kdsManage: 'KDS Yönetimi',
  kitchenPrepare: 'Mutfak Hazırlık',
  issueReport: 'Sorun Bildir',
  whatsappBot: 'WhatsApp Bot',
  auditRead: 'Denetim Kayıtları',
  auditRaw: 'Audit Log (ham)',
} as const;

export type Capability = keyof typeof CAPABILITIES;

const CAPABILITY_MATRIX: Readonly<Record<Capability, Partial<Record<Role, boolean>>>> = {
  platformManage: { MASTER: true },
  tenantManage: { MASTER: true },
  featureFlags: { MASTER: true },
  branchManage: { MASTER: true },
  menuPricing: { OWNER: true },
  staffManage: { OWNER: true, MANAGER: true },
  ledgerAccess: { OWNER: true, MANAGER: true, CASHIER: true },
  reportsAccess: { OWNER: true, MANAGER: true },
  tableOpen: { OWNER: true, MANAGER: true, CASHIER: true, WAITER: true },
  paymentTake: { OWNER: true, CASHIER: true },
  shiftManage: { OWNER: true, MANAGER: true, CASHIER: true },
  voidApprove: { OWNER: true, MANAGER: true },
  discountApprove: { OWNER: true, MANAGER: true },
  kdsManage: { MANAGER: true },
  kitchenPrepare: { KITCHEN: true },
  issueReport: { KITCHEN: true, WAITER: true },
  whatsappBot: { OWNER: true, MANAGER: true },
  auditRead: { OWNER: true },
  auditRaw: { MASTER: true },
};

const VIEW_CAPABILITIES: Readonly<Record<AppView, readonly Capability[]>> = {
  PLATFORM: ['platformManage'],
  OWNER_DASHBOARD: ['menuPricing', 'staffManage', 'reportsAccess'],
  MANAGEMENT: ['shiftManage', 'kdsManage'],
  FLOOR: ['tableOpen'],
  POS: ['tableOpen'],
  KDS: ['kdsManage'],
  CASHIER: ['paymentTake', 'shiftManage'],
  END_OF_DAY: ['ledgerAccess'],
};

const DEFAULT_VIEW_PRIORITY: readonly AppView[] = [
  'PLATFORM', 'OWNER_DASHBOARD', 'MANAGEMENT', 'CASHIER', 'KDS', 'FLOOR', 'POS', 'END_OF_DAY',
];

const VIEWS_WITHOUT_NAV_ITEM: readonly AppView[] = ['POS', 'PLATFORM'];

const NAV_ITEM_SUPPRESSED: Readonly<Partial<Record<Role, readonly AppView[]>>> = {
  OWNER: ['MANAGEMENT'],
};

export function hasCapability(role: Role, capability: Capability): boolean {
  return CAPABILITY_MATRIX[capability][role] === true;
}

export function canAccessView(role: Role, view: AppView): boolean {
  return VIEW_CAPABILITIES[view].every((capability) => hasCapability(role, capability));
}

export function accessibleViews(role: Role): readonly AppView[] {
  return DEFAULT_VIEW_PRIORITY.filter((view) => canAccessView(role, view));
}

export function navigableViews(role: Role): readonly AppView[] {
  return DEFAULT_VIEW_PRIORITY.filter(
    (view) => canAccessView(role, view)
      && !VIEWS_WITHOUT_NAV_ITEM.includes(view)
      && !(NAV_ITEM_SUPPRESSED[role] ?? []).includes(view)
  );
}

export function defaultViewFor(role: Role): AppView | null {
  return accessibleViews(role)[0] ?? null;
}

export function isKnownRole(role: string): role is Role {
  return (ROLES as readonly string[]).includes(role);
}