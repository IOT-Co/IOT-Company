import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    // Uses Node's `node:test` runner (`npx tsx --test`), not Vitest APIs.
    exclude: ["**/node_modules/**", "src/lib/jwt-access-expiry.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
