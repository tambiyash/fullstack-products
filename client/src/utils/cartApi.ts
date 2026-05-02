import type { CartItem } from "../types/cart";

export type CartItemsRecord = Record<number, CartItem>;

async function parseJson<T>(res: Response): Promise<T> {
  return res.json() as Promise<T>;
}

export async function createCart(): Promise<string> {
  const res = await fetch("/carts", { method: "POST" });
  if (!res.ok) {
    throw new Error(`Failed to create cart: ${res.status}`);
  }
  const data = await parseJson<{ id: string }>(res);
  return data.id;
}

export async function getCart(cartId: string): Promise<CartItemsRecord> {
  const res = await fetch(`/carts/${cartId}`);
  if (res.status === 404) {
    throw new Error("not_found");
  }
  if (!res.ok) {
    throw new Error(`Failed to load cart: ${res.status}`);
  }
  const data = await parseJson<{ items: CartItemsRecord }>(res);
  return data.items;
}

export async function addCartItem(
  cartId: string,
  productId: number
): Promise<CartItemsRecord> {
  const res = await fetch(`/carts/${cartId}/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });
  if (!res.ok) {
    throw new Error(`Failed to add to cart: ${res.status}`);
  }
  const data = await parseJson<{ items: CartItemsRecord }>(res);
  return data.items;
}

export async function decrementCartItem(
  cartId: string,
  productId: number
): Promise<CartItemsRecord> {
  const res = await fetch(`/carts/${cartId}/decrement`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });
  if (!res.ok) {
    throw new Error(`Failed to update cart: ${res.status}`);
  }
  const data = await parseJson<{ items: CartItemsRecord }>(res);
  return data.items;
}

export async function removeCartItem(
  cartId: string,
  productId: number
): Promise<CartItemsRecord> {
  const res = await fetch(`/carts/${cartId}/items/${productId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Failed to remove line: ${res.status}`);
  }
  const data = await parseJson<{ items: CartItemsRecord }>(res);
  return data.items;
}

export async function clearCartItems(cartId: string): Promise<CartItemsRecord> {
  const res = await fetch(`/carts/${cartId}/items`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`Failed to clear cart: ${res.status}`);
  }
  const data = await parseJson<{ items: CartItemsRecord }>(res);
  return data.items;
}
