/**
 * useCartStore.ts — Sipariş sepeti ve masa bağlamı (AGENTS.md §6.3)
 */
import { create } from 'zustand';
import type { CartItemDto } from '@services/ipc/contract';

interface CartState {
  activeTableId: string | null;
  items: CartItemDto[];
  setActiveTable: (tableId: string | null) => void;
  addItem: (item: CartItemDto) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  activeTableId: null,
  items: [],
  setActiveTable: (tableId) => set({ activeTableId: tableId }),
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          ),
        };
      }
      return { items: [...state.items, item] };
    }),
  removeItem: (productId) =>
    set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
  setQuantity: (productId, quantity) =>
    set((state) => ({
      items: quantity <= 0
        ? state.items.filter((i) => i.productId !== productId)
        : state.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
    })),
  clear: () => set({ items: [], activeTableId: null }),
}));

export function cartSubtotal(items: CartItemDto[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}