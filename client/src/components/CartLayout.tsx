import { useMemo } from "react";
import { formatPrice } from "../utils/product";
import { useCartStore } from "../store/cartStore";

interface CartLayoutProps {
  /** Optional close handler (used by popover) */
  onClose?: () => void;
  /** Outer container classes for the panel/card */
  className?: string;
  /** Max-height class for the scroll area */
  scrollAreaClassName?: string;
  /** ARIA label for the cart container */
  ariaLabel?: string;
  /** Optional role for the cart container */
  role?: "dialog" | "complementary";
}

export function CartLayout({
  onClose,
  className,
  scrollAreaClassName,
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
      className={
        className ??
        "rounded-card bg-surface shadow-sm ring-1 ring-border"
      }
      aria-label={ariaLabel}
      role={role}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <h2 className="text-lg font-semibold text-fg">Your Cart</h2>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-fg hover:bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
              aria-label="Close cart"
            >
              <span aria-hidden className="text-lg leading-none">
                ×
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="h-px bg-border" />

      <div className={scrollAreaClassName ?? "max-h-[60vh] overflow-auto px-5 py-4"}>
        {cartItems.length === 0 ? (
          <p className="py-8 text-center text-muted">Your cart is empty.</p>
        ) : (
          <ul className="flex flex-col gap-4" role="list" aria-label="Cart items">
            {cartItems.map((item) => (
              <li key={item.product.id} className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-bg ring-1 ring-border/60">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-fg">
                    {item.product.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                    <span>Qty:</span>
                    <button
                      type="button"
                      onClick={() => decrement(item.product.id)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-surface text-fg hover:bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                      aria-label={`Decrease ${item.product.title} quantity`}
                    >
                      <span aria-hidden className="text-base leading-none">
                        –
                      </span>
                    </button>
                    <span
                      className="min-w-6 text-center font-semibold text-fg"
                      aria-label={`Cart quantity for ${item.product.title}: ${item.quantity}`}
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => add(item.product)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                      aria-label={`Increase ${item.product.title} quantity`}
                    >
                      <span aria-hidden className="text-base leading-none">
                        +
                      </span>
                    </button>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-base font-semibold text-brand-600">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                  <p className="text-xs text-muted">
                    {formatPrice(item.product.price)} × {item.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="px-5 pb-5">
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm text-muted">Total:</span>
          <span className="text-2xl font-semibold text-fg">
            {formatPrice(totalPrice)}
          </span>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            className="rounded-control bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60"
            disabled={cartItems.length === 0}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

