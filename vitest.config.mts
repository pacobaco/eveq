import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: {
    alias: {
      "@/lib/live": path.resolve(import.meta.dirname, "packages/live-sessions/src/lib"),
      "@/components": path.resolve(import.meta.dirname, "packages/live-sessions/src/components"),
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  test: { environment: "node" },
});
