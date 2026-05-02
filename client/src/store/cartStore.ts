import { create } from "zustand";
import type { Product } from "../types/product";
import type { CartItem } from "../types/cart";
import * as cartApi from "../utils/cartApi";
import {
  clearStoredCartId,
  getStoredCartId,
  setStoredCartId,
} from "../utils/cartStorage";

export type { CartItem };

export interface CartState {
  isOpen: boolean;
  items: Record<number, CartItem>;
  hydrated: boolean;

  open: () => void;
  close: () => void;
  toggle: () => void;

  hydrateFromApi: () => Promise<void>;
  add: (product: Product) => Promise<void>;
  decrement: (productId: number) => Promise<void>;
  remove: (productId: number) => Promise<void>;
  clear: () => Promise<void>;
}

async function ensureCartId(): Promise<string> {
  let id = getStoredCartId();
  if (id) return id;
  id = await cartApi.createCart();
  setStoredCartId(id);
  return id;
}

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  items: {},
  hydrated: false,

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),

  hydrateFromApi: async () => {
    const id = getStoredCartId();
    if (!id) {
      set({ hydrated: true });
      return;
    }
    try {
      const items = await cartApi.getCart(id);
      set({ items, hydrated: true });
    } catch {
      clearStoredCartId();
      set({ items: {}, hydrated: true });
    }
  },

  add: async (product) => {
    const cartId = await ensureCartId();
    const items = await cartApi.addCartItem(cartId, product.id);
    set({ items });
  },

  decrement: async (productId) => {
    const cartId = getStoredCartId();
    if (!cartId) return;
    const items = await cartApi.decrementCartItem(cartId, productId);
    set({ items });
  },

  remove: async (productId) => {
    const cartId = getStoredCartId();
    if (!cartId) return;
    const items = await cartApi.removeCartItem(cartId, productId);
    set({ items });
  },

  clear: async () => {
    const cartId = getStoredCartId();
    if (!cartId) {
      set({ items: {} });
      return;
    }
    const items = await cartApi.clearCartItems(cartId);
    set({ items });
  },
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
