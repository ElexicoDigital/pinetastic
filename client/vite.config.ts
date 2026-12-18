// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { loadEnv } from 'vite';

// Server-only credentials for local development. Vercel supplies these at runtime.
if (process.env['NODE_ENV'] !== 'production') {
  const local = loadEnv('development', process.cwd(), ['SITE_PASSWORD', 'SESSION_SECRET']);
  for (const key of ['SITE_PASSWORD', 'SESSION_SECRET']) {
    if (local[key]) process.env[key] = local[key];
  }
}

export default defineConfig({
  nitro: { preset: "vercel" },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
