import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // The saved deck is added by vite.config.ts and is not needed in tests.
      "virtual:pitch-deck": path.resolve(__dirname, "./src/test/no-deck.ts"),
      "virtual:pitch-details": path.resolve(__dirname, "./src/test/no-deck.ts"),
    },
  },
});
