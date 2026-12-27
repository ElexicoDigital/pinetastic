// Runs after `vite build`. Nitro marks every /assets/* response as cacheable for a year, 404s
// included, so a file requested while a deployment is going live stays "missing" on Cloudflare
// long after it exists. Keep the year for files that are found; never store the ones that are not.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = new URL("../.vercel/output/config.json", import.meta.url);

// Other build targets have no Vercel output.
if (existsSync(file)) {
  const config = JSON.parse(readFileSync(file, "utf8"));
  const isAssetCache = (route) =>
    route.src?.startsWith("/assets/") && route.headers?.["cache-control"]?.includes("immutable");
  const found = config.routes.filter(isAssetCache);
  const routes = config.routes.filter((route) => !isAssetCache(route));
  const filesystem = routes.findIndex((route) => route.handle === "filesystem");
  if (!found.length || filesystem < 0) {
    console.warn("vercel-asset-cache: Nitro's asset routes have changed, nothing was updated");
  } else {
    routes.splice(filesystem + 1, 0, {
      src: "/(?:assets|pine)/(.*)",
      headers: { "cache-control": "no-store" },
      continue: true,
    });
    routes.push({ handle: "hit" }, ...found.map((route) => ({ ...route, continue: true })));
    writeFileSync(file, JSON.stringify({ ...config, routes }, null, 2));
    console.log("vercel-asset-cache: missing assets are no longer cached");
  }
}
