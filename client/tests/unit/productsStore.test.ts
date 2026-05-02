import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useProductsStore } from "../../src/store/productsStore";
import type { Product } from "../../src/types/product";

const mockProducts: Product[] = [
  {
    id: 1,
    title: "Test",
    price: 99,
    description: "Desc",
    category: "cat",
    image: "https://example.com/img.png",
    rating: { rate: 4, count: 1 },
  },
];

describe("productsStore", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    useProductsStore.setState({ products: [], loading: false, error: null });
  });

  afterEach(() => {
    vi.stubGlobal("fetch", originalFetch);
  });

  it("fetchProducts sets loading then products on success", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    } as Response);

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().loading).toBe(false);
    expect(useProductsStore.getState().error).toBe(null);
    expect(useProductsStore.getState().products).toEqual(mockProducts);
  });

  it("fetchProducts sets error on failed response", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce({ ok: false, status: 500 } as Response);

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().loading).toBe(false);
    expect(useProductsStore.getState().products).toEqual([]);
    expect(useProductsStore.getState().error).toContain("500");
  });

  it("fetchProducts sets error on network failure", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    await useProductsStore.getState().fetchProducts();

    expect(useProductsStore.getState().loading).toBe(false);
    expect(useProductsStore.getState().error).toBe("Network error");
  });
});
