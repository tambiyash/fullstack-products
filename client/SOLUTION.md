## Solution

This implementation delivers a responsive Product Listing Page with a cart experience (including quantity management and price calculations) while keeping the code modular, testable, and accessible.

## Designs

I started with a simple visual reference so the UI would have a consistent direction while building features.

Reference mocks used:

- `public/mocks/product-list-mock.png`
- `public/mocks/cart-mock.png`

## Development

**Stack**

- **React 18 + TypeScript** (Vite)
- **Tailwind CSS v4** (CSS-first configuration)
- **State**: Zustand
- **Animations**: `motion/react` (via the `motion` package)
- **Testing**: Vitest + React Testing Library
- **Package manager**: Bun

**Runtime**

- **Node**: 22

## Design System - Equal Experts Branding

I kept styling consistent by introducing a token-based theme layer and using semantic colors across components.

**Theme tokens**

- Defined in `src/styles/theme.css` using Tailwind v4 `@theme`
- Semantic tokens used throughout the UI:
  - `bg-bg`, `bg-surface`, `border-border`
  - `text-fg`, `text-muted`
  - `brand-*` for primary actions and accents

**Brand colors**

- Primary: `brand-600` (used for main actions and emphasis)
- Supporting shades: `brand-50` → `brand-900` for badges, hover states, and accents

**Typography + spacing**

- Global font stack set in theme (`--font-sans`)
- Layout uses a simple **8px spacing rhythm** via Tailwind spacing utilities (`2, 4, 6, 8, ...`)

## High-level architecture

The app is intentionally split into small, single-purpose modules:

- **API + types**
  - `src/utils/api.ts` (endpoint)
  - `src/types/product.ts` (Product type)
- **Stores**
  - `src/store/productsStore.ts` (product list fetch + loading/error)
  - `src/store/cartStore.ts` (cart items, quantities, totals, UI open/close)
- **Hooks**
  - `src/hooks/useProducts.ts` triggers product fetch on mount
- **UI components**
  - `ProductGrid` / `ProductCard` for the listing
  - `CartLayout` as the single source of truth for cart UI
  - `CartPopover` (mobile/tablet) + `CartSidebar` (desktop) reuse `CartLayout`
  - `Navbar` (sticky) with responsive cart toggle
- **Motion presets**
  - `src/motion/presets.ts` centralizes transitions/variants so animations stay consistent and easy to tweak

## State Management

**Zustand** is used for app-level state:

- **Products store**
  - Fetches product data from the provided JSON endpoint
  - Exposes `products`, `loading`, `error`, `fetchProducts`
- **Cart store**
  - `items` keyed by product id (`Record<number, CartItem>`)
  - `add(product)` increments quantity (supports “add as many times as possible”)
  - `decrement(productId)` decrements and removes the item when quantity reaches 0
  - `isOpen` controls the popover on smaller layouts

## Testing

Testing is split into two layers:

**Unit tests** (`tests/unit`)

- Component behavior and store logic in isolation
- Includes a test for `src/main.tsx` to verify the React root mount call

**Integration tests** (`tests/integration`)

- Covers the full flow: render app → products load → add/increment/decrement/remove → totals update
- File: `tests/integration/cart-flow.test.tsx`

**Coverage**

- Script: `bun run test:coverage`
- Uses `@vitest/coverage-v8` pinned to the same major version as Vitest to avoid mixed-version issues

## How to run

From the repo root:

- **Install**: `bun install`
- **Dev**: `bun run dev`
- **Unit + integration tests**: `bun run test:run`
- **Coverage**: `bun run test:coverage`
- **Build**: `bun run build`