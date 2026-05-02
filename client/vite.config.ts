import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const productsProxy = {
  "/products": {
    target: "http://localhost:3000",
    changeOrigin: true,
  },
  "/carts": {
    target: "http://localhost:3000",
    changeOrigin: true,
  },
} as const;

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { ...productsProxy },
  },
  preview: {
    proxy: { ...productsProxy },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/unit/setup.ts"],
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
  },
});
