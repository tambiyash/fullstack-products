import { useCartStore, selectTotalItems } from "../store/cartStore";
import styles from "./Navbar.module.css";

export function Navbar() {
  const toggle = useCartStore((s) => s.toggle);
  const totalItems = useCartStore(selectTotalItems);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brandRow}>
          <span className={styles.logo}>EE</span>
          <div className={styles.brandText}>
            <div className={styles.tagline}>Storefront</div>
            <div className={styles.titleRow}>
              <span className={styles.titleAccent}>Equal</span>{" "}
              <span className={styles.titleRest}>Experts</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggle}
          className={styles.cartButton}
          aria-label="Toggle cart"
        >
          <span className={styles.iconWrap}>
            <svg
              className={styles.icon}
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
            {totalItems > 0 && (
              <span
                className={styles.badge}
                aria-label={`${totalItems} items in cart`}
              >
                {totalItems}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>
      </div>
    </header>
  );
}
