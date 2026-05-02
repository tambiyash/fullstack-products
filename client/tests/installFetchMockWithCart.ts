import type { Product } from "../src/types/product";
import type { CartItem } from "../src/types/cart";

/** Stable id returned by mocked `POST /carts` (matches server UUID format). */
export const TEST_CART_ID = "00000000-0000-4000-8000-000000000001";

function buildCartRecord(
  products: Product[],
  lines: Map<number, number>
): Record<number, CartItem> {
  const items: Record<number, CartItem> = {};
  for (const [id, qty] of lines) {
    const p = products.find((x) => x.id === id);
    if (p) items[id] = { product: p, quantity: qty };
  }
  return items;
}

/**
 * In-memory cart + catalog for Vitest: wires `/products`, `/carts`, add, decrement, clear, remove line.
 */
export function installFetchMockWithCart(products: Product[]) {
  const lines = new Map<number, number>();

  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.url;

      if (url.includes("/products")) {
        return {
          ok: true,
          json: async () => products,
        } as unknown as Response;
      }

      if (url === "/carts" && init?.method === "POST") {
        return {
          ok: true,
          status: 201,
          json: async () => ({ id: TEST_CART_ID }),
        } as unknown as Response;
      }

      if (
        url === `/carts/${TEST_CART_ID}` &&
        (!init?.method || init.method === "GET")
      ) {
        return {
          ok: true,
          json: async () => ({
            items: buildCartRecord(products, lines),
          }),
        } as unknown as Response;
      }

      if (url === `/carts/${TEST_CART_ID}/add` && init?.method === "POST") {
        const body = JSON.parse(init?.body as string) as { productId: number };
        lines.set(body.productId, (lines.get(body.productId) ?? 0) + 1);
        return {
          ok: true,
          json: async () => ({
            items: buildCartRecord(products, lines),
          }),
        } as unknown as Response;
      }

      if (url === `/carts/${TEST_CART_ID}/decrement` && init?.method === "POST") {
        const body = JSON.parse(init?.body as string) as { productId: number };
        const q = (lines.get(body.productId) ?? 0) - 1;
        if (q <= 0) lines.delete(body.productId);
        else lines.set(body.productId, q);
        return {
          ok: true,
          json: async () => ({
            items: buildCartRecord(products, lines),
          }),
        } as unknown as Response;
      }

      if (url === `/carts/${TEST_CART_ID}/items` && init?.method === "DELETE") {
        lines.clear();
        return {
          ok: true,
          json: async () => ({ items: {} }),
        } as unknown as Response;
      }

      const lineDelete = url.match(
        new RegExp(`^/carts/${TEST_CART_ID}/items/(\\d+)$`)
      );
      if (lineDelete && init?.method === "DELETE") {
        lines.delete(Number(lineDelete[1]));
        return {
          ok: true,
          json: async () => ({
            items: buildCartRecord(products, lines),
          }),
        } as unknown as Response;
      }

      return {
        ok: false,
        status: 404,
        json: async () => ({}),
      } as unknown as Response;
    }) as unknown as typeof fetch
  );
}
