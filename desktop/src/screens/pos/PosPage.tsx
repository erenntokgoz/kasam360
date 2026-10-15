/**
 * PosPage.tsx — Sipariş &/payment ekranı (Faz 17 F7)
 */
import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { CatalogPanel } from './CatalogPanel';
import { CartPanel } from './CartPanel';
import { PaymentModal } from './PaymentModal';
import { ModifierModal } from './ModifierModal';
import { useCartStore, cartSubtotal } from '@stores/useCartStore';
import { useAuthStore } from '@stores/useAuthStore';
import type { ProductDto } from '@services/ipc/contract';

export default function PosPage(): JSX.Element {
  const { tableId } = useParams({ from: '/pos/$tableId' });
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [modifierTarget, setModifierTarget] = useState<ProductDto | null>(null);
  const subtotal = cartSubtotal(items);

  return (
    <div className="flex h-[calc(100vh-7rem)] gap-4">
      <div className="min-w-0 flex-1">
        <CatalogPanel onProductSelect={setModifierTarget} />
      </div>
      <div className="w-96 shrink-0">
        <CartPanel tableId={tableId} subtotal={subtotal} onPayment={() => setPaymentOpen(true)} />
      </div>
      {modifierTarget && (<ModifierModal product={modifierTarget} onClose={() => setModifierTarget(null)} />)}
      {paymentOpen && (<PaymentModal tableId={tableId} total={subtotal} actorRole={user?.role ?? ''} actorId={user?.id ?? ''} onClose={() => setPaymentOpen(false)} />)}
    </div>
  );
}