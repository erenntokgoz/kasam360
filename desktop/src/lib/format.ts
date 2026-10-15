/**
 * format.ts — Para ve sayı biçimlendirme (AGENTS.md §2)
 *
 * Tüm tutarlar INTEGER kuruş. Float YASAK.
 */

const tlFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Kuruş INTEGER'ını "₺1.234,56" biçimine çevirir. */
export function formatMoney(cents: number): string {
  return tlFormatter.format(cents / 100);
}

/** Kuruş INTEGER'ını işaretsiz "1.234,56" biçimine çevirir. */
export function formatAmount(cents: number): string {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/** Yüzde değerini tek ondalıkla biçimler. */
export function formatPercent(ratio: number): string {
  return `${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(ratio * 100)}%`;
}