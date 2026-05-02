import { create } from "zustand";
import type { Product } from "../types/product";

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartState {
  isOpen: boolean;
  items: Record<number, CartItem>;

  open: () => void;
  close: () => void;
  toggle: () => void;

  add: (product: Product) => void;
  decrement: (productId: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  items: {},

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),

  add: (product) =>
    set((s) => {
      const existing = s.items[product.id];
      const nextQty = (existing?.quantity ?? 0) + 1;
      return {
        items: {
          ...s.items,
          [product.id]: { product, quantity: nextQty },
        },
      };
    }),

  decrement: (productId) =>
    set((s) => {
      const existing = s.items[productId];
      if (!existing) return s;
      const nextQty = existing.quantity - 1;
      if (nextQty <= 0) {
        const { [productId]: _removed, ...rest } = s.items;
        return { items: rest };
      }
      return {
        items: {
          ...s.items,
          [productId]: { ...existing, quantity: nextQty },
        },
      };
    }),

  remove: (productId) =>
    set((s) => {
      const { [productId]: _removed, ...rest } = s.items;
      return { items: rest };
    }),

  clear: () => set({ items: {} }),
}));

export function selectCartLines(state: CartState): CartItem[] {
  return Object.values(state.items);
}

export function selectTotalItems(state: CartState): number {
  return Object.values(state.items).reduce((sum, l) => sum + l.quantity, 0);
}

export function selectTotalPrice(state: CartState): number {
  return Object.values(state.items).reduce(
    (sum, l) => sum + l.product.price * l.quantity,
    0
  );
}

