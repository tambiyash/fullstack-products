import type { Product } from "../types/product";
import { truncate, formatPrice, DESCRIPTION_MAX_LENGTH } from "../utils/product";
import { useCartStore } from "../store/cartStore";
import { AnimatedNumber } from "./AnimatedNumber";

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
      className="flex h-full flex-col rounded-card bg-surface shadow-sm ring-1 ring-border/80 overflow-hidden"
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative h-52 w-full shrink-0 bg-bg">
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-4">
        <p
          className="text-xs font-medium uppercase tracking-wide text-brand-600"
          data-testid="product-category"
        >
          {product.category}
        </p>
        <h2 className="text-fg font-semibold line-clamp-2" data-testid="product-title">
          {product.title}
        </h2>
        <p className="text-sm text-muted line-clamp-2 flex-1" data-testid="product-description">
          {truncatedDescription}
        </p>
        <p className="text-lg font-semibold text-brand-600" data-testid="product-price">
          {formatPrice(product.price)}
        </p>
        <div className="mt-2 flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => decrement(product.id)}
            className={[
              "inline-flex items-center justify-center rounded-control border border-border bg-surface text-fg shadow-sm",
              "hover:bg-bg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2",
              "transition-all duration-200 ease-out overflow-hidden",
              quantity > 0 ? "w-12 opacity-100 translate-x-0" : "w-0 opacity-0 -translate-x-2 border-transparent",
            ].join(" ")}
            aria-label={`Decrease ${product.title} quantity`}
            disabled={quantity <= 0}
          >
            <span aria-hidden className="text-xl leading-none">
              –
            </span>
          </button>

          <button
            type="button"
            onClick={() => increment(product)}
            className={[
              "flex items-center justify-center gap-2 rounded-control bg-brand-600 px-4 py-2.5 text-sm font-medium text-white",
              "hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60",
              "transition-[flex] duration-200 ease-out",
              quantity > 0 ? "flex-1" : "w-full",
            ].join(" ")}
            aria-label={`Add ${product.title} to cart`}
          >
            <span className="whitespace-nowrap">Add to cart</span>
            <span className="relative inline-flex items-center">
              <svg
                className="h-4 w-4"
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
                <span className="absolute -right-2 -top-2 text-[11px] font-extrabold leading-none text-white drop-shadow-sm">
                  <AnimatedNumber
                    value={quantity}
                    className="tabular-nums"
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
