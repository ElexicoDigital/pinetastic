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

// The v2 folder leaves behind file names that Cloudflare and browsers stored as "404 for a year"
// during the 26 Dec 2026 deployment. Both builds need it: server-rendered pages link to assets too.
const assetFileNames = "assets/v2/[name]-[hash][extname]";
const scriptFileNames = "assets/v2/[name]-[hash].js";

export default defineConfig({
  nitro: { preset: "vercel" },
  vite: {
    environments: {
      client: {
        build: {
          rollupOptions: {
            output: {
              entryFileNames: scriptFileNames,
              chunkFileNames: scriptFileNames,
              assetFileNames,
            },
          },
        },
      },
      ssr: { build: { rollupOptions: { output: { assetFileNames } } } },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
