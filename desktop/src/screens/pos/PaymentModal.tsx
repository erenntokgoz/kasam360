/**
 * PaymentModal.tsx — Ödeme akışı (Faz 17 F7, §5.6)
 */
import { useState } from 'react';
import { Banknote, CreditCard, NotebookPen, Split } from 'lucide-react';
import { GlassModal, Text, VStack, HStack, AppleButton, GlassInput, MoneyDisplay, StatusBadge, GlassKeypad } from '@design-system';
import { processPayment, processSplitPayment, type PaymentPayloadDto, type CartItemDto } from '@services/ipc/contract';
import { useCartStore } from '@stores/useCartStore';
import { cn } from '@lib/cn';

type PayMethod = 'NAKIT' | 'KART' | 'VERESIYE' | 'PARCALI';

const METHODS: readonly { id: PayMethod; label: string; icon: typeof Banknote }[] = [
  { id: 'NAKIT', label: 'Nakit', icon: Banknote },
  { id: 'KART', label: 'Kart', icon: CreditCard },
  { id: 'VERESIYE', label: 'Veresiye', icon: NotebookPen },
  { id: 'PARCALI', label: 'Parçalı', icon: Split },
];

export interface PaymentModalProps {
  tableId: string;
  total: number;
  actorRole: string;
  actorId: string;
  onClose: () => void;
}

export function PaymentModal({ tableId, total, actorRole, actorId, onClose }: PaymentModalProps): JSX.Element {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const [method, setMethod] = useState<PayMethod>('NAKIT');
  const [tendered, setTendered] = useState('');
  const [debtDirectoryId, setDebtDirectoryId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const tenderedCents = Math.round(Number(tendered || '0') * 100);
  const change = Math.max(0, tenderedCents - total);

  function buildPayload(): PaymentPayloadDto {
    const cartItems: CartItemDto[] = items.map((item) => ({ productId: item.productId, name: item.name, price: item.price, quantity: item.quantity }));
    return {
      transactionId: `txn_${Date.now()}`,
      timestamp: new Date().toISOString(),
      method,
      amountTendered: tenderedCents,
      totalAmount: total,
      changeAmount: method === 'NAKIT' ? change : 0,
      items: cartItems,
      customerRef: tableId,
      actorId,
      debtDirectoryId: method === 'VERESIYE' ? debtDirectoryId.trim() : undefined,
    };
  }

  async function onConfirm(): Promise<void> {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      if (method === 'VERESIYE' && debtDirectoryId.trim() === '') {
        setError('Veresiye için müşteri cari kartı seçilmelidir.');
        return;
      }
      if (method === 'NAKIT' && tenderedCents < total) {
        setError('Alınan tutar toplamdan küçük.');
        return;
      }
      const payload = buildPayload();
      const result = method === 'PARCALI' ? await processSplitPayment({ payload, actorRole }) : await processPayment({ payload, actorRole });
      if (result.success) { setSuccess(true); clear(); } else { setError(result.message || 'Ödeme alınamadı'); }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ödeme alınamadı');
    } finally { setBusy(false); }
  }

  if (success) {
    return (
      <GlassModal open onClose={onClose} title="Ödeme alındı">
        <VStack gap="4" className="py-6 text-center">
          <span className="flex justify-center"><StatusBadge tone="success">Tamamlandı</StatusBadge></span>
          <Text variant="subheadline" tone="secondary">Adisyon kapatıldı.</Text>
          <AppleButton variant="primary" onClick={onClose}>Kapat</AppleButton>
        </VStack>
      </GlassModal>
    );
  }

  return (
    <GlassModal open onClose={onClose} title="Ödeme" footer={<HStack gap="3"><AppleButton variant="ghost" onClick={onClose}>Vazgeç</AppleButton><AppleButton variant="primary" busy={busy} onClick={onConfirm}>Ödemeyi onayla</AppleButton></HStack>}>
      <VStack gap="5">
        <HStack gap="3" className="justify-between">
          <Text variant="subheadline" tone="secondary">Ödenecek tutar</Text>
          <MoneyDisplay cents={total} variant="title2" />
        </HStack>
        <div className="grid grid-cols-2 gap-3">
          {METHODS.map((item) => (
            <button key={item.id} type="button" onClick={() => setMethod(item.id)} aria-pressed={method === item.id} className={cn('flex h-14 items-center justify-center gap-2 rounded-md border text-subheadline font-medium', 'transition-colors duration-150 ease-apple', method === item.id ? 'border-brand bg-brand/15 text-brand' : 'border-border bg-glass-thin text-text-secondary')}>
              <item.icon size={18} strokeWidth={1.5} />{item.label}
            </button>
          ))}
        </div>
        {method === 'NAKIT' && (
          <VStack gap="3">
            <GlassInput label="Alınan tutar (₺)" inputMode="decimal" value={tendered} onChange={(e) => setTendered(e.target.value)} />
            <HStack gap="3" className="justify-between">
              <Text variant="footnote" tone="tertiary">Para üstü</Text>
              <MoneyDisplay cents={change} variant="headline" tone="success" />
            </HStack>
            <GlassKeypad onDigit={(digit) => setTendered((prev) => prev + digit)} onBackspace={() => setTendered((prev) => prev.slice(0, -1))} onClear={() => setTendered('')} />
          </VStack>
        )}
        {method === 'VERESIYE' && (<GlassInput label="Cari kart (müşteri)" value={debtDirectoryId} onChange={(e) => setDebtDirectoryId(e.target.value)} error={error && debtDirectoryId.trim() === '' ? error : undefined} />)}
        {method === 'PARCALI' && (<Text variant="footnote" tone="tertiary">Parçalı ödeme dilimleri kasa ekranından yönetilir.</Text>)}
        {error && method !== 'VERESIYE' && (<Text variant="footnote" className="text-danger" role="alert">{error}</Text>)}
      </VStack>
    </GlassModal>
  );
}