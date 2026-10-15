/**
 * mocks.ts — Tarayıcı geliştirme mock'ları (Faz 17)
 */
import { isTauri, registerMock } from './dispatcher';

export function registerDevMocks(): void {
  if (isTauri()) return;

  registerMock('get_floor_plan', () => [
    { id: 'tbl_01', name: 'M1', status: 'OCCUPIED', openedAt: new Date(Date.now() - 42 * 60_000).toISOString(), waiterId: 'usr_01', currentTotal: 124500 },
    { id: 'tbl_02', name: 'M2', status: 'AVAILABLE', openedAt: null, waiterId: null, currentTotal: 0 },
    { id: 'tbl_03', name: 'M3', status: 'OCCUPIED', openedAt: new Date(Date.now() - 17 * 60_000).toISOString(), waiterId: 'usr_02', currentTotal: 87500 },
    { id: 'tbl_04', name: 'M4', status: 'RESERVED', openedAt: null, waiterId: null, currentTotal: 0 },
    { id: 'tbl_05', name: 'M5', status: 'AVAILABLE', openedAt: null, waiterId: null, currentTotal: 0 },
    { id: 'tbl_06', name: 'M6', status: 'OCCUPIED', openedAt: new Date(Date.now() - 95 * 60_000).toISOString(), waiterId: 'usr_01', currentTotal: 231000 },
    { id: 'tbl_07', name: 'M7', status: 'AVAILABLE', openedAt: null, waiterId: null, currentTotal: 0 },
    { id: 'tbl_08', name: 'M8', status: 'RESERVED', openedAt: null, waiterId: null, currentTotal: 0 },
  ]);

  registerMock('pos_get_categories', () => [
    { id: 'cat_01', name: 'Ana Yemekler', sortOrder: 1 },
    { id: 'cat_02', name: 'İçecekler', sortOrder: 2 },
    { id: 'cat_03', name: 'Tatlılar', sortOrder: 3 },
  ]);

  registerMock('pos_get_products', () => [
    { id: 'prd_01', name: 'Adana Kebap', price: 32000, categoryId: 'cat_01', isActive: true },
    { id: 'prd_02', name: 'Lahmacun', price: 12000, categoryId: 'cat_01', isActive: true },
    { id: 'prd_03', name: 'Ayran', price: 3500, categoryId: 'cat_02', isActive: true },
    { id: 'prd_04', name: 'Baklava', price: 18000, categoryId: 'cat_03', isActive: true },
    { id: 'prd_05', name: 'Mercimek Çorbası', price: 8500, categoryId: 'cat_01', isActive: true },
    { id: 'prd_06', name: 'Kola', price: 5000, categoryId: 'cat_02', isActive: true },
  ]);

  registerMock('get_daily_summary', () => ({
    totalRevenueCents: 1845000,
    totalOrders: 47,
    paymentMethods: { NAKIT: 923000, KART: 842000, VERESIYE: 80000 },
  }));

  registerMock('get_active_shift', () => ({
    id: 'sft_01', cashierId: 'usr_cashier', cashierName: 'Kasa Sorumlusu',
    openedAt: new Date(Date.now() - 5 * 3_600_000).toISOString(), closedAt: null,
    openingCash: 500000, closingCash: null, status: 'OPEN',
  }));
}