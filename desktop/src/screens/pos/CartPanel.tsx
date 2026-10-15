/**
 * CartPanel.tsx — POS sepet paneli (Faz 17 F7)
 */
import { Trash2, CreditCard } from 'lucide-react';
import type { CartItemDto } from '@services/ipc/contract';
import { useCartStore } from '@stores/useCartStore';
import { LiquidGlass, Text, VStack, HStack, AppleButton, MoneyDisplay, Icon } from '@design-system';

export interface CartPanelProps {
  tableId: string;
  subtotal: number;
  onPayment: () => void;
}

export function CartPanel({ tableId, subtotal, onPayment }: CartPanelProps): JSX.Element {
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <LiquidGlass level="heavy" radius="lg" padding="p-0" className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-4">
        <Text variant="headline">Adisyon</Text>
        <Text variant="caption1" tone="tertiary">Masa: {tableId}</Text>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {items.length === 0 ? (
          <VStack gap="2" className="py-10 text-center">
            <Text variant="subheadline" tone="tertiary">Sepet boş</Text>
            <Text variant="caption1" tone="quaternary">Soldaki katalogdan ürün ekleyin.</Text>
          </VStack>
        ) : (
          <VStack gap="3">
            {items.map((item) => (<CartRow key={item.productId} item={item} onQuantityChange={(qty) => setQuantity(item.productId, qty)} onRemove={() => removeItem(item.productId)} />))}
          </VStack>
        )}
      </div>
      <div className="border-t border-border px-5 py-4">
        <VStack gap="4">
          <HStack gap="3" className="justify-between">
            <Text variant="subheadline" tone="secondary">Toplam</Text>
            <MoneyDisplay cents={subtotal} variant="title2" />
          </HStack>
          <AppleButton variant="primary" size="lg" fullWidth icon={CreditCard} disabled={items.length === 0} onClick={onPayment}>Ödeme al</AppleButton>
        </VStack>
      </div>
    </LiquidGlass>
  );
}

function CartRow({ item, onQuantityChange, onRemove }: { item: CartItemDto; onQuantityChange: (quantity: number) => void; onRemove: () => void }): JSX.Element {
  const lineTotal = item.price * item.quantity;

  return (
    <div className="flex items-center gap-3 rounded-md bg-glass-thin px-3 py-2.5">
      <VStack gap="1" className="min-w-0 flex-1">
        <Text variant="subheadline" className="truncate">{item.name}</Text>
        <HStack gap="2">
          <MoneyDisplay cents={item.price} variant="caption1" tone="muted" bare />
          <Text variant="caption1" tone="quaternary">× {item.quantity}</Text>
        </HStack>
      </VStack>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onQuantityChange(item.quantity - 1)} aria-label={`${item.name} miktarını azalt`} className="h-11 w-11 rounded-xs text-body text-text-secondary hover:bg-glass-regular">−</button>
        <span className="tnum w-6 text-center text-subheadline">{item.quantity}</span>
        <button type="button" onClick={() => onQuantityChange(item.quantity + 1)} aria-label={`${item.name} miktarını artır`} className="h-11 w-11 rounded-xs text-body text-text-secondary hover:bg-glass-regular">+</button>
      </div>
      <span className="tnum w-20 text-right"><MoneyDisplay cents={lineTotal} variant="subheadline" /></span>
      <button type="button" onClick={onRemove} aria-label={`${item.name} kalemini sil`} className="h-11 w-11 rounded-xs text-text-tertiary hover:text-danger hover:bg-glass-regular"><Icon icon={Trash2} size="sm" /></button>
    </div>
  );
}