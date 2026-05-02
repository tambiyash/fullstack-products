import { useProducts } from "./hooks/useProducts";
import { ProductGrid } from "./components/ProductGrid";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { useCartStore } from "./store/cartStore";
import { Navbar } from "./components/Navbar";
import { CartPopover } from "./components/CartPopover";
import { CartSidebar } from "./components/CartSidebar";

export default function App() {
  const { products, loading, error, fetchProducts } = useProducts();
  const addToCart = useCartStore((s) => s.add);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="lg:hidden">
        <CartPopover />
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_26rem]">
          <section>
            {loading && <LoadingState />}
            {error && (
              <ErrorState message={error} onRetry={() => void fetchProducts()} />
            )}
            {!loading && !error && !products.length && (
              <p className="py-16 text-center text-muted">No products found.</p>
            )}
            {!loading && !error && !!products.length && (
              <ProductGrid products={products} onAddToCart={addToCart} />
            )}
          </section>

          <section className="hidden lg:block">
            <CartSidebar />
          </section>
        </div>
      </main>
    </div>
  );
}
