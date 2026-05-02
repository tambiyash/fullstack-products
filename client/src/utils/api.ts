/**
 * Product catalog is always loaded from this app's backend (`GET /products`), which reads PostgreSQL.
 * In dev / preview, Vite proxies `/products` to the API (see `vite.config.ts`).
 */
export const PRODUCTS_API_URL = "/products";
