import "@testing-library/jest-dom";
import { afterEach, beforeEach } from "vitest";

/** jsdom / Node localStorage can be incomplete; use an in-memory store for cart id tests. */
const memoryStore: Record<string, string> = {};

const localStoragePolyfill = {
  getItem: (key: string) => memoryStore[key] ?? null,
  setItem: (key: string, value: string) => {
    memoryStore[key] = value;
  },
  removeItem: (key: string) => {
    delete memoryStore[key];
  },
  clear: () => {
    for (const k of Object.keys(memoryStore)) delete memoryStore[k];
  },
  get length() {
    return Object.keys(memoryStore).length;
  },
  key: (i: number) => Object.keys(memoryStore)[i] ?? null,
};

Object.defineProperty(globalThis, "localStorage", {
  value: localStoragePolyfill,
  configurable: true,
  writable: true,
});

beforeEach(() => {
  localStoragePolyfill.clear();
});

afterEach(() => {
  localStoragePolyfill.clear();
});
