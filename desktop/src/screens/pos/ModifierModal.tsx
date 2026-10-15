/**
 * ModifierModal.tsx — Ürün modifier seçimi (Faz 17 F7)
 */
import { GlassModal, Text, VStack, HStack, AppleButton, MoneyDisplay } from '@design-system';
import type { ProductDto } from '@services/ipc/contract';
import { useCartStore } from '@stores/useCartStore';

export interface ModifierModalProps {
  product: ProductDto;
  onClose: () => void;
}

export function ModifierModal({ product, onClose }: ModifierModalProps): JSX.Element {
  const addItem = useCartStore((s) => s.addItem);

  function addToCart(): void {
    addItem({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
    onClose();
  }

  return (
    <GlassModal open onClose={onClose} title={product.name} footer={<HStack gap="3"><AppleButton variant="ghost" onClick={onClose}>Vazgeç</AppleButton><AppleButton variant="primary" onClick={addToCart}>Sepete ekle</AppleButton></HStack>}>
      <VStack gap="5">
        <HStack gap="3" className="justify-between">
          <Text variant="subheadline" tone="secondary">Birim fiyat</Text>
          <MoneyDisplay cents={product.price} variant="headline" />
        </HStack>
        <Text variant="footnote" tone="tertiary">Bu ürün için ek seçenek tanımlı değil.</Text>
      </VStack>
    </GlassModal>
  );
}