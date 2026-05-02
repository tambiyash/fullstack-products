import { useMemo } from "react";
import { formatPrice } from "../utils/product";
import { useCartStore } from "../store/cartStore";
import styles from "./CartLayout.module.css";

export type CartLayoutVariant = "default" | "popover" | "sidebar";

interface CartLayoutProps {
  variant?: CartLayoutVariant;
  onClose?: () => void;
  ariaLabel?: string;
  role?: "dialog" | "complementary";
}

const shellClass: Record<CartLayoutVariant, string> = {
  default: styles.shellDefault,
  popover: styles.shellPopover,
  sidebar: styles.shellSidebar,
};

const scrollClass: Record<CartLayoutVariant, string> = {
  default: styles.scrollDefault,
  popover: styles.scrollPopover,
  sidebar: styles.scrollSidebar,
};

export function CartLayout({
  variant = "default",
  onClose,
  ariaLabel = "Cart",
  role = "complementary",
}: CartLayoutProps) {
  const items = useCartStore((s) => s.items);
  const add = useCartStore((s) => s.add);
  const decrement = useCartStore((s) => s.decrement);

  const { cartItems, totalItems, totalPrice } = useMemo(() => {
    const cartItemsArray = Object.values(items);
    return {
      cartItems: cartItemsArray,
      totalItems: cartItemsArray.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: cartItemsArray.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    };
  }, [items]);

  return (
    <div
      className={shellClass[variant]}
      aria-label={ariaLabel}
      role={role}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>Your Cart</h2>
        <div className={styles.headerActions}>
          <span className={styles.countBadge}>
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={styles.closeButton}
              aria-label="Close cart"
            >
              <span aria-hidden className={styles.closeIcon}>
                ×
              </span>
            </button>
          )}
        </div>
      </div>
      <div className={styles.divider} />

      <div className={scrollClass[variant]}>
        {cartItems.length === 0 ? (
          <p className={styles.empty}>Your cart is empty.</p>
        ) : (
          <ul className={styles.list} role="list" aria-label="Cart items">
            {cartItems.map((item) => (
              <li key={item.product.id} className={styles.item}>
                <div className={styles.thumb}>
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    loading="lazy"
                  />
                </div>
                <div className={styles.itemBody}>
                  <p className={styles.itemTitle}>{item.product.title}</p>
                  <div className={styles.qtyRow}>
                    <span>Qty:</span>
                    <button
                      type="button"
                      onClick={() => void decrement(item.product.id)}
                      className={styles.qtyButton}
                      aria-label={`Decrease ${item.product.title} quantity`}
                    >
                      <span aria-hidden className={styles.qtyGlyph}>
                        –
                      </span>
                    </button>
                    <span
                      className={styles.qtyValue}
                      aria-label={`Cart quantity for ${item.product.title}: ${item.quantity}`}
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void add(item.product)}
                      className={styles.qtyButtonPlus}
                      aria-label={`Increase ${item.product.title} quantity`}
                    >
                      <span aria-hidden className={styles.qtyGlyph}>
                        +
                      </span>
                    </button>
                  </div>
                </div>
                <div className={styles.itemPrices}>
                  <p className={styles.lineTotal}>
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                  <p className={styles.lineDetail}>
                    {formatPrice(item.product.price)} × {item.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Total:</span>
          <span className={styles.totalValue}>{formatPrice(totalPrice)}</span>
        </div>

        <div className={styles.checkoutWrap}>
          <button
            type="button"
            className={styles.checkout}
            disabled={cartItems.length === 0}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
