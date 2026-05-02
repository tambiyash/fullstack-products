const STORAGE_KEY = "ee_cart_id";

export function getStoredCartId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredCartId(id: string): void {
  localStorage.setItem(STORAGE_KEY, id);
}

export function clearStoredCartId(): void {
  localStorage.removeItem(STORAGE_KEY);
}
