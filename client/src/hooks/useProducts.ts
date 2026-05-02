import { useEffect } from "react";
import { useProductsStore } from "../store/productsStore";

export function useProducts() {
  const { products, loading, error, fetchProducts } = useProductsStore();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, fetchProducts };
}
