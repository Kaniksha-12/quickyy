import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** The tests run in plain Node: no browser, no server, no Supabase project. */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
