import { CartLayout } from "./CartLayout";

export function CartSidebar() {
  return (
    <CartLayout
      ariaLabel="Cart"
      className="sticky top-18 rounded-card bg-surface shadow-sm ring-1 ring-border"
      scrollAreaClassName="max-h-[calc(100vh-18rem)] overflow-auto px-5 py-4"
    />
  );
}

