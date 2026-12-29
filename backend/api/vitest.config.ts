import { defineConfig } from "vitest/config";

// Keeps the API's tests self-contained: without this file Vitest walks up and
// picks the web client's config in the repository root.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "src/**/*.test.ts"]
  }
});
