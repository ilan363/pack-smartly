import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const distRoot = "dist";
const vercelStaticDir = join(".vercel", "output", "static");
const nitroPublicDir = join(".output", "public");
const legacyClientDir = join(distRoot, "client");

/** @returns {string | undefined} */
function resolveSourceDir() {
  // En CI de Vercel (VERCEL=1) Nitro escribe aquí, no en .output/public.
  if (existsSync(vercelStaticDir)) {
    return vercelStaticDir;
  }
  if (existsSync(nitroPublicDir)) {
    return nitroPublicDir;
  }
  if (existsSync(legacyClientDir)) {
    return legacyClientDir;
  }
  return undefined;
}

const sourceDir = resolveSourceDir();
if (!sourceDir) {
  console.error(
    "[flatten-dist] No se encontró .vercel/output/static, .output/public ni dist/client. ¿Falló vite build?",
  );
  process.exit(1);
}

if (existsSync(distRoot)) {
  rmSync(distRoot, { recursive: true, force: true });
}

mkdirSync(distRoot, { recursive: true });
cpSync(sourceDir, distRoot, { recursive: true });

// Shared nginx (Nominalia, etc.) often has no try_files SPA fallback — only real files
// are served. Mirror index.html into each client route so deep links and
// post-login redirects (window.location.assign) don't 404.
const SPA_ROUTE_DIRS = [
  "admin",
  "assistant",
  "auth/callback",
  "checklists",
  "contact",
  "dashboard",
  "saved-suitcases",
  "suitcases",
  "weather",
];

const indexHtmlPath = join(distRoot, "index.html");
if (existsSync(indexHtmlPath)) {
  const indexHtml = readFileSync(indexHtmlPath, "utf8");
  for (const routeDir of SPA_ROUTE_DIRS) {
    const targetDir = join(distRoot, ...routeDir.split("/"));
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(join(targetDir, "index.html"), indexHtml);
  }
}

console.log(`[flatten-dist] dist/ listo para nginx/Vercel (desde ${sourceDir})`);
