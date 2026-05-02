import type { Product } from "../types/product";
import { truncate, formatPrice, DESCRIPTION_MAX_LENGTH } from "../utils/product";
import { useCartStore } from "../store/cartStore";
import { AnimatedNumber } from "./AnimatedNumber";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const truncatedDescription = truncate(product.description, DESCRIPTION_MAX_LENGTH);
  const quantity = useCartStore((s) => s.items[product.id]?.quantity ?? 0);
  const increment = onAddToCart ?? useCartStore((s) => s.add);
  const decrement = useCartStore((s) => s.decrement);

  return (
    <article
      className={styles.article}
      data-testid={`product-card-${product.id}`}
    >
      <div className={styles.imageWrap}>
        <img
          src={product.image}
          alt={product.title}
          className={styles.image}
          loading="lazy"
        />
      </div>
      <div className={styles.body}>
        <p className={styles.category} data-testid="product-category">
          {product.category}
        </p>
        <h2 className={styles.title} data-testid="product-title">
          {product.title}
        </h2>
        <p className={styles.description} data-testid="product-description">
          {truncatedDescription}
        </p>
        <p className={styles.price} data-testid="product-price">
          {formatPrice(product.price)}
        </p>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => void decrement(product.id)}
            className={
              quantity > 0
                ? `${styles.btnDecrement} ${styles.btnDecrementVisible}`
                : `${styles.btnDecrement} ${styles.btnDecrementHidden}`
            }
            aria-label={`Decrease ${product.title} quantity`}
            disabled={quantity <= 0}
          >
            <span aria-hidden className={styles.decrementGlyph}>
              –
            </span>
          </button>

          <button
            type="button"
            onClick={() => void increment(product)}
            className={`${styles.btnAdd} ${quantity > 0 ? styles.btnAddSplit : styles.btnAddFull}`}
            aria-label={`Add ${product.title} to cart`}
          >
            <span className={styles.addLabel}>Add to cart</span>
            <span className={styles.iconGroup}>
              <svg
                className={styles.cartIcon}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {quantity > 0 && (
                <span className={styles.qtyBadge}>
                  <AnimatedNumber
                    value={quantity}
                    ariaLabel={`${quantity} of this item in cart`}
                  />
                </span>
              )}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
