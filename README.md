# Product Listing Page — Monorepo

A **product listing page (PLP)** with cart UI: **React** frontend loads the catalog via **`GET /products`** on the same app backend; **Express** serves that route from **PostgreSQL** (same JSON shape as the original assignment dataset).

## Quick start

```bash
bun install
```

**Database (pick one):**

- **Docker:** start Docker Desktop (or Colima), then `bun run db:up`. Set `server/.env` from `server/.env.example` (URL must match your Postgres user/password).
- **Local Postgres:** create database `equal_experts_plp`, configure `DATABASE_URL` in `server/.env`.

Then:

```bash
bun run db:setup    # migrate + seed (run once, or after resetting DB)
bun run dev         # Vite + API together
```

- **Frontend:** Vite dev server (default [http://localhost:5173](http://localhost:5173))
- **API:** [http://localhost:3000](http://localhost:3000) — `GET /products`, `GET /health`

**Other root scripts:** `bun run build`, `bun run test`, `bun run lint`, `bun run db:down` (stops Docker Compose DB).

---

## Architecture overview

```mermaid
flowchart LR
  subgraph browser [Browser]
    React[React App]
  end
  subgraph dev [Local dev]
    Vite[Vite dev server :5173]
    API[Express API :3000]
    PG[(PostgreSQL)]
  end
  React -->|GET /products same-origin| Vite
  Vite -->|proxy /products| API
  API -->|SQL| PG
```

**Separation of concerns:** the UI owns presentation and **in-browser cart state**. The API owns the **product catalog** read from Postgres. The database is the **source of truth** for catalog rows (seeded from `server/data/products.json`).

---

## Monorepo layout

| Area | Role |
|------|------|
| **Repository root** | Bun `workspaces` (`client`, `server`), shared npm scripts, optional `docker-compose.yml` for Postgres |
| **`client/`** | Vite + React 18 + TypeScript + CSS Modules + Vitest + Testing Library |
| **`server/`** | Bun runs TypeScript: Express + `pg` + `dotenv` + `cors` |

One lockfile at the root (`bun.lock`). Each package can still be deployed independently (static SPA vs Node process).

---

## Client architecture

**Entry:** `client/src/main.tsx` → `App.tsx`. No Redux/React Query; state uses **Zustand** module stores.

### Catalog (async)

- `client/src/hooks/useProducts.ts` — triggers fetch on mount via the products store.
- `client/src/store/productsStore.ts` — `products`, `loading`, `error`, `fetchProducts()` using `fetch` + JSON parse into `Product[]`.
- `client/src/utils/api.ts` — **`PRODUCTS_API_URL` is always `"/products"`** (relative to the page origin). The Express app serves this from PostgreSQL. Vite **proxies** `/products` to `http://localhost:3000` during **`dev`** and **`preview`** (see `client/vite.config.ts`). For real production, serve the SPA behind the same host as the API or a reverse proxy that forwards `/products` to the Node service.

### Cart (server-backed)

- `client/src/utils/cartStorage.ts` — persists **`ee_cart_id`** in `localStorage`.
- `client/src/utils/cartApi.ts` — `fetch` helpers for `/carts` routes.
- `client/src/store/cartStore.ts` — **`hydrateFromApi`**, **`add`**, **`decrement`**, **`remove`**, **`clear`** call the API and set `items` from JSON (anonymous cart per browser).

### UI composition

- **`App`** — layout, loading / error / empty states; passes `onAddToCart` into the grid.
- **`ProductGrid` / `ProductCard`** — PLP tiles; cards subscribe to the cart store for quantity UI.
- **`Navbar`** — mobile cart toggle and item count badge.
- **`CartSidebar`** (large screens) / **`CartPopover`** (small screens) — wrap **`CartLayout`** (line items, qty controls, totals).
- **`client/src/utils/product.ts`** — formatting helpers (`formatPrice`, `truncate`, etc.).
- **Styles:** `client/src/index.css` (global base), `client/src/styles/theme.css` (design tokens), **CSS Modules** (`*.module.css`) co-located with components.

---

## Server architecture

### Runtime and configuration

- `server/src/index.ts` — Express app, `cors`, `express.json()` for cart bodies, routes.
- `server/src/db/pool.ts` — shared `pg` `Pool` from `DATABASE_URL` (via `dotenv`; parsed with `pg-connection-string` for correct SCRAM `password` handling).

### HTTP API

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Liveness probe (`{ ok: true }`) |
| `GET /products` | Product array matching the assignment JSON shape (`rating: { rate, count }`) |
| `POST /carts` | Create an anonymous cart; returns `{ id: "<uuid>" }` |
| `GET /carts/:cartId` | Cart snapshot `{ items: Record<productId, { product, quantity }> }` |
| `POST /carts/:cartId/add` | Body `{ productId }` — increment line quantity (upsert) |
| `POST /carts/:cartId/decrement` | Body `{ productId }` — decrement; removes row at zero |
| `DELETE /carts/:cartId/items/:productId` | Remove a line |
| `DELETE /carts/:cartId/items` | Clear all lines |

### Data layer

- **`server/src/scripts/migrate.ts`** — creates `products`, **`carts`** (uuid PK), and **`cart_items`** (composite PK, FKs to `carts` and `products`).
- **`server/src/scripts/seed.ts`** — loads `server/data/products.json`, **upserts** with `ON CONFLICT (id) DO UPDATE`.
- **`server/src/cartRoutes.ts`** — cart HTTP handlers and SQL.
- **`bun run db:setup`** (from root: same via workspace filter) runs migrate then seed.

The query in `GET /products` uses `json_build_object` so the API response mirrors the original static file layout.

---

## End-to-end flow (development)

1. React mounts; `useProducts` dispatches `fetchProducts()`.
2. Browser requests `GET /products` to the **Vite** origin (port 5173).
3. Vite **proxies** to `http://localhost:3000/products`.
4. Express queries Postgres and returns a JSON array.
5. Zustand `productsStore` updates; **`App`** renders **`ProductGrid`** or error/loading UI.

**Cart:** on load, **`hydrateFromApi`** reads `ee_cart_id` from `localStorage` and **`GET /carts/:id`**. Add / decrement sync via **`POST .../add`** and **`POST .../decrement`**; the store replaces `items` from each response. Vite proxies **`/carts`** to the API in dev and preview.

---

## Testing

- **Vitest** + **jsdom** + **Testing Library** under `client/tests/`.
- Unit tests for stores (mocked `fetch`) and components; integration tests for cart flows.
- The API has no automated tests in-repo yet; a typical next step is Supertest against a test database or Testcontainers.

---

## Environment

- **`server/.env`** — copy from `server/.env.example`. `DATABASE_URL` must be a full Postgres URL (include password for TCP + SCRAM). Docker Compose defaults are documented in `.env.example`.
- **`client`:** no env vars required for the product endpoint; deploy the API so **`GET /products`** is available on the same origin as the SPA (or adjust your reverse proxy).

---

## Trade-offs and extensions

- **Cart is browser-only** — simple for the exercise; production e-commerce would add sessions, server-side cart, inventory, and payments.
- **Read-only catalog API** — no auth or input validation on `GET /products`; adding admin or checkout would require authn/z and validated writes.
- **`bunfig.toml`** uses `linker = "hoisted"` to reduce install issues on some external-volume setups (e.g. EXDEV during `bun install`).

For assignment submission notes, see `client/SOLUTION.md` and the original brief in `client/README.md` if present.
