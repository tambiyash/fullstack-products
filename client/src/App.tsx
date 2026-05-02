import { useEffect } from "react";
import { useProducts } from "./hooks/useProducts";
import { ProductGrid } from "./components/ProductGrid";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { useCartStore } from "./store/cartStore";
import { Navbar } from "./components/Navbar";
import { CartPopover } from "./components/CartPopover";
import { CartSidebar } from "./components/CartSidebar";
import styles from "./App.module.css";

export default function App() {
  const { products, loading, error, fetchProducts } = useProducts();
  const addToCart = useCartStore((s) => s.add);
  useEffect(() => {
    void useCartStore.getState().hydrateFromApi();
  }, []);

  return (
    <div className={styles.root}>
      <Navbar />
      <div className={styles.mobileCart}>
        <CartPopover />
      </div>

      <main className={styles.main}>
        <div className={styles.grid}>
          <section>
            {loading && <LoadingState />}
            {error && (
              <ErrorState message={error} onRetry={() => void fetchProducts()} />
            )}
            {!loading && !error && !products.length && (
              <p className={styles.emptyMessage}>No products found.</p>
            )}
            {!loading && !error && !!products.length && (
              <ProductGrid products={products} onAddToCart={addToCart} />
            )}
          </section>

          <section className={styles.desktopSidebar}>
            <CartSidebar />
          </section>
        </div>
      </main>
    </div>
  );
}
