// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { existsSync, readFileSync } from 'node:fs';
import { loadEnv } from 'vite';

// Server-only credentials for local development. Vercel supplies these at runtime.
if (process.env['NODE_ENV'] !== 'production') {
  const local = loadEnv('development', process.cwd(), ['SITE_PASSWORD', 'SESSION_SECRET', 'PITCH_EDIT_CODE']);
  for (const key of ['SITE_PASSWORD', 'SESSION_SECRET', 'PITCH_EDIT_CODE']) {
    if (local[key]) process.env[key] = local[key];
  }
}

// The v2 folder leaves behind file names that Cloudflare and browsers stored as "404 for a year"
// during the 26 Dec 2026 deployment. Both builds need it: server-rendered pages link to assets too.
const assetFileNames = "assets/v2/[name]-[hash][extname]";
const scriptFileNames = "assets/v2/[name]-[hash].js";

// Saved by scripts/render-pitch.mjs: the slides, and the slides with buttons followed by every detail page.
const decks: Record<string, string> = { 'virtual:pitch-deck': 'private/Pinetastic.pdf', 'virtual:pitch-details': 'private/Pinetastic-details.pdf' };

export default defineConfig({
  nitro: { preset: "vercel" },
  vite: {
    // Loaded only when a file is exported. Preparing them at the start keeps the local page from reloading then.
    optimizeDeps: { include: ['modern-screenshot', 'pdf-lib', 'fflate'] },
    server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private/**'] } },
    plugins: [{
      name: 'pitch-files',
      resolveId: id => (decks[id] ? '\0' + id : null),
      load(id, options) {
        const file = decks[id.slice(1)];
        if (!file) return;
        if (!options?.ssr) throw new Error('The saved deck is server-only');
        if (!existsSync(file)) return 'export default null';
        this.addWatchFile(file);
        return `export default Buffer.from("${readFileSync(file).toString('base64')}", "base64")`;
      },
    }],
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
