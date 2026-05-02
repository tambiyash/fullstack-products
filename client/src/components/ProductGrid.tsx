import { ProductCard } from "./ProductCard";
import type { Product } from "../types/product";
import styles from "./ProductGrid.module.css";

interface ProductGridProps {
  products: Product[];
  onAddToCart?: (product: Product) => void;
}

export function ProductGrid({ products, onAddToCart }: ProductGridProps) {
  return (
    <ul
      className={styles.grid}
      role="list"
      aria-label="Product list"
    >
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard product={product} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  );
}
