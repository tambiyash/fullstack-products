import { useCartStore } from "../store/cartStore";
import { CartLayout } from "./CartLayout";

export function CartPopover() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-black/20"
        aria-label="Close cart backdrop"
        onClick={close}
      />

      {/* Popover */}
      <div className="absolute right-4 top-20 w-[min(92vw,26rem)]">
        <CartLayout
          role="dialog"
          ariaLabel="Cart"
          onClose={close}
          className="rounded-card bg-surface shadow-xl ring-1 ring-border"
          scrollAreaClassName="max-h-[60vh] overflow-auto px-5 py-4"
        />
      </div>
    </div>
  );
}

