import { useCartStore } from "../store/cartStore";
import { CartLayout } from "./CartLayout";
import styles from "./CartPopover.module.css";

export function CartPopover() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);

  if (!isOpen) return null;

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close cart backdrop"
        onClick={close}
      />

      <div className={styles.panelWrap}>
        <CartLayout
          variant="popover"
          role="dialog"
          ariaLabel="Cart"
          onClose={close}
        />
      </div>
    </div>
  );
}
