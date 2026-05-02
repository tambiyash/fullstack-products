import styles from "./LoadingState.module.css";

export function LoadingState() {
  return (
    <div
      className={styles.root}
      role="status"
      aria-live="polite"
      aria-label="Loading products"
    >
      <div className={styles.spinner} aria-hidden />
      <p className={styles.caption}>Loading products…</p>
    </div>
  );
}
