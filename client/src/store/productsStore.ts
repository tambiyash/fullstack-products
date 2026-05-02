import { create } from "zustand";
import type { Product } from "../types/product";
import { PRODUCTS_API_URL } from "../utils/api";

export interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(PRODUCTS_API_URL);
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const data = (await res.json()) as Product[];
      set({ products: data, loading: false, error: null });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load products";
      set({ products: [], loading: false, error: message });
    }
  },
}));
