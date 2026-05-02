const REMOTE_PRODUCTS_JSON =
  "https://equalexperts.github.io/frontend-take-home-test-data/products.json";

/** Vite dev server proxies `/products` to the API; production can set `VITE_PRODUCTS_URL`. */
export const PRODUCTS_API_URL =
  import.meta.env.VITE_PRODUCTS_URL ??
  (import.meta.env.DEV ? "/products" : REMOTE_PRODUCTS_JSON);
