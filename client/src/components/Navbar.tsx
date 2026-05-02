import { useCartStore, selectTotalItems } from "../store/cartStore";

export function Navbar() {
  const toggle = useCartStore((s) => s.toggle);
  const totalItems = useCartStore(selectTotalItems);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-extrabold text-white shadow-sm">
            EE
          </span>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-muted">Storefront</div>
            <div className="text-base font-semibold sm:text-lg">
              <span className="text-brand-600">Equal</span>{" "}
              <span className="text-fg">Experts</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggle}
          className="relative inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm font-medium text-fg shadow-sm hover:bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 lg:hidden"
          aria-label="Toggle cart"
        >
          <span className="relative">
            <svg
              className="h-5 w-5"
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
                className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold leading-none text-white"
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

