import { describe, expect, it } from 'vitest';
import { isCatalogResponse } from './catalogApi';

// Sabit test kimlikleri: katalog doğrulayıcısı yalnız önek ve ULID biçimine bakar.
const ids = {
  packageId: 'pkg_01arz3ndektsv4rrffq69g5fa1', productId: 'prd_01arz3ndektsv4rrffq69g5fa7', priceId: 'prc_01arz3ndektsv4rrffq69g5fa2',
} as const;
const pkg = {
  packageId: ids.packageId, packageVersion: 1, productId: ids.productId,
  name: 'TEST_A Başlangıç', description: 'Sentetik fiyat görünüm testi', sortOrder: 0, highlighted: true,
  featureKeys: ['feat_kds'], features: [{ key: 'feat_kds', name: 'Mutfak ekranı', description: 'Hazırlığı görüntüler.' }],
  deviceLimit: 2, status: 'published',
  price: { priceId: ids.priceId, amountCents: 125_000, currency: 'TRY', interval: 'month', taxBehavior: 'inclusive', version: 1, effectiveAt: '2026-11-07T00:00:00Z' },
};
const catalog = { productId: ids.productId, revision: `sha256-${'a'.repeat(64)}`, packages: [pkg] };

describe('Package catalog response', () => {
  it('accepts exact integer-cents published package values', () => {
    expect(isCatalogResponse(catalog)).toBe(true);
  });

  it('rejects fractional cents, unknown features, draft rows, and malformed revisions', () => {
    expect(isCatalogResponse({ ...catalog, packages: [{ ...pkg, price: { ...pkg.price, amountCents: 1250.5 } }] })).toBe(false);
    expect(isCatalogResponse({ ...catalog, packages: [{ ...pkg, featureKeys: ['feat_future'], features: [{ key: 'feat_future', name: 'Gelecek', description: '' }] }] })).toBe(false);
    expect(isCatalogResponse({ ...catalog, packages: [{ ...pkg, status: 'draft' }] })).toBe(false);
    expect(isCatalogResponse({ ...catalog, revision: 'old' })).toBe(false);
  });
});
