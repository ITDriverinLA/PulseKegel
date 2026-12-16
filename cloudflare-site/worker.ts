/**
 * PulseKegel site Worker (SPEC-P10 Phase 1).
 *
 * Static files live in cloudflare-site/dist (built by
 * scripts/build-cloudflare-site.mjs) and are served by Workers static assets.
 * This script only runs for requests that do not match a static file, plus the
 * paths listed in wrangler.jsonc "run_worker_first". It mirrors what the
 * Express server in server/index.ts + server/routes.ts does today:
 *
 * - /api/* and /analytics* are proxied, unchanged (method, headers, query,
 *   body), to the Replit origin, so shipped apps keep working.
 * - www.pulsekegel.com -> 301 https://pulsekegel.com + same path and query.
 * - "/" or "/manifest" with an expo-platform: ios|android header is proxied to
 *   Replit (Expo Go manifest), as are /ios/*, /android/* and /<ts>/_expo/*.
 * - Page routes (/, /about, /app, /privacy, /music, /for-partners, /blog/,
 *   /blog/:slug) are served from the hidden /_cf/pages/ folder with the same
 *   status codes, trailing-slash handling and X-Robots-Tag headers as Express.
 * - Anything else gets the same 404 Express sends today.
 *
 * Free Workers plan only: no KV, D1, R2, Durable Objects or paid features.
 */

import { isUnsafeBlogSlug } from "../server/blogSlug";

interface AssetFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: AssetFetcher;
  /** Origin for /api/* and /analytics*, e.g. https://pulse-kegal.replit.app */
  ORIGIN: string;
  /**
   * Shared secret with Replit (same value as PK_PROXY_SECRET in Replit
   * Secrets / Production app secrets). Set with `wrangler secret put PK_PROXY_SECRET`.
   * When unset, proxied requests carry no x-pk-* headers and Express falls
   * back to X-Forwarded-For.
   */
  PK_PROXY_SECRET?: string;
}

const APEX = "pulsekegel.com";
const INDEX = "index, follow";
const NOINDEX = "noindex, follow";
const HIDDEN = "/_cf/";

// Express route table (server/routes.ts). Express matches case-insensitively
// and treats a trailing slash as optional, so both are handled here.
const PAGES: Record<string, { file: string; robots: string }> = {
  "/": { file: "index.html", robots: INDEX },
  "/about": { file: "about.html", robots: INDEX },
  "/app": { file: "app.html", robots: NOINDEX },
  "/privacy": { file: "privacy.html", robots: INDEX },
  "/music": { file: "music.html", robots: INDEX },
  "/for-partners": { file: "for-partners.html", robots: INDEX },
};

const TEXT_FILES: Record<string, string> = {
  "/sitemap.xml": "application/xml; charset=utf-8",
  "/llms.txt": "text/plain; charset=utf-8",
  "/robots.txt": "text/plain; charset=utf-8",
};

const HTML = "text/html; charset=utf-8";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Same page Express (finalhandler) sends for an unmatched route. */
function expressNotFound(method: string, rawPath: string): Response {
  const body =
    "<!DOCTYPE html>\n" +
    '<html lang="en">\n' +
    "<head>\n" +
    '<meta charset="utf-8">\n' +
    "<title>Error</title>\n" +
    "</head>\n" +
    "<body>\n" +
    "<pre>Cannot " +
    escapeHtml(method) +
    " " +
    escapeHtml(rawPath) +
    "</pre>\n" +
    "</body>\n" +
    "</html>\n";
  return new Response(body, {
    status: 404,
    headers: {
      "Content-Type": HTML,
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": INDEX,
    },
  });
}

/** Same 301 serve-static sends for a directory requested without its slash. */
function directoryRedirect(location: string): Response {
  const body =
    "<!DOCTYPE html>\n" +
    '<html lang="en">\n' +
    "<head>\n" +
    '<meta charset="utf-8">\n' +
    "<title>Redirecting</title>\n" +
    "</head>\n" +
    "<body>\n" +
    "<pre>Redirecting to " +
    escapeHtml(location) +
    "</pre>\n" +
    "</body>\n" +
    "</html>\n";
  return new Response(body, {
    status: 301,
    headers: {
      Location: location,
      "Content-Type": "text/html; charset=UTF-8",
      "Content-Security-Policy": "default-src 'none'",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": INDEX,
    },
  });
}

/** res.redirect(301, ...) from Express. */
function expressRedirect(location: string): Response {
  return new Response("Moved Permanently. Redirecting to " + location, {
    status: 301,
    headers: {
      Location: location,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": INDEX,
    },
  });
}

async function serveAsset(
  env: Env,
  request: Request,
  assetPath: string,
  headers: Record<string, string>,
  status = 200,
): Promise<Response | null> {
  const url = new URL(request.url);
  url.pathname = assetPath;
  url.search = "";
  const res = await env.ASSETS.fetch(
    new Request(url.toString(), {
      method: request.method,
      headers: request.headers,
    }),
  );
  if (res.status === 404) return null;
  if (res.status !== 200 && res.status !== 304) return res;
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  if (status !== 200 && res.status === 200) {
    return new Response(out.body, { status, headers: out.headers });
  }
  return out;
}

async function proxyToOrigin(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, env.ORIGIN);
  const headers = new Headers(request.headers);
  // Express runs with trust proxy 1, so keep the real client IP visible
  // for the per-IP rate limits on /api/analytics and /api/weekly-review.
  const clientIp = request.headers.get("cf-connecting-ip");
  if (clientIp) headers.set("x-forwarded-for", clientIp);
  // Per-visitor rate limiting on Replit (server/clientIp.ts): never let a
  // visitor supply the proxy headers themselves.
  headers.delete("x-pk-client-ip");
  headers.delete("x-pk-proxy-secret");
  if (env.PK_PROXY_SECRET && clientIp) {
    headers.set("x-pk-client-ip", clientIp);
    headers.set("x-pk-proxy-secret", env.PK_PROXY_SECRET);
  }
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const init: RequestInit & { duplex?: string } = {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: "manual",
    cache: "no-store",
  };
  if (hasBody) init.duplex = "half";
  const res = await fetch(target.toString(), init);
  // Pass status, headers and body through unchanged.
  return new Response(res.body, res);
}

let dirsCache: Set<string> | null = null;
async function knownDirectories(
  env: Env,
  request: Request,
): Promise<Set<string>> {
  if (dirsCache) return dirsCache;
  const url = new URL(request.url);
  url.pathname = HIDDEN + "dirs.json";
  url.search = "";
  try {
    const res = await env.ASSETS.fetch(new Request(url.toString()));
    dirsCache = new Set(res.ok ? ((await res.json()) as string[]) : []);
  } catch {
    dirsCache = new Set();
  }
  return dirsCache;
}

export async function handleRequest(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  const method = request.method.toUpperCase();
  const rawPath = url.pathname;
  const path = rawPath.toLowerCase();

  // 1. www -> apex, before anything else (server/index.ts setupApexHostRedirect).
  if (host === "www." + APEX) {
    return Response.redirect("https://" + APEX + rawPath + url.search, 301);
  }

  // 2. Backend: proxy to Replit untouched.
  if (path.startsWith("/api") || path.startsWith("/analytics")) {
    return proxyToOrigin(request, env);
  }

  // 3. Expo Go manifest and bundles stay on Replit.
  const expoPlatform = request.headers.get("expo-platform");
  if (
    (rawPath === "/" || rawPath === "/manifest") &&
    (expoPlatform === "ios" || expoPlatform === "android")
  ) {
    return proxyToOrigin(request, env);
  }
  if (
    /^\/(ios|android)\//.test(rawPath) ||
    /^\/\d+-\d+\/_expo\//.test(rawPath)
  ) {
    return proxyToOrigin(request, env);
  }

  // The hidden build folder is never served directly.
  if (path.startsWith(HIDDEN)) {
    return expressNotFound(method, rawPath);
  }

  if (method !== "GET" && method !== "HEAD") {
    return expressNotFound(method, rawPath);
  }

  // 4. Generated text files with the exact Express content types.
  const textType = TEXT_FILES[rawPath];
  if (textType) {
    const res = await serveAsset(env, request, rawPath, {
      "Content-Type": textType,
      "X-Robots-Tag": INDEX,
    });
    if (res) return res;
  }

  // 5. Pages. "/" must match exactly; the rest allow one trailing slash.
  const pageKey = path === "/" ? "/" : path.replace(/\/$/, "");
  const page =
    rawPath === "/" ? PAGES["/"] : pageKey !== "/" ? PAGES[pageKey] : undefined;
  if (page) {
    const res = await serveAsset(env, request, HIDDEN + "pages/" + page.file, {
      "Content-Type": HTML,
      "X-Robots-Tag": page.robots,
    });
    if (res) return res;
  }

  // 6. Blog. /blog -> 301 /blog/ (serve-static), /blog/ -> index,
  //    /blog/:slug and /blog/:slug/ -> post, /blog/:slug.html -> 301 /blog/:slug
  //    when there is no such file (an existing file is served as a static asset).
  if (rawPath === "/blog") return directoryRedirect("/blog/" + url.search);
  if (path === "/blog/") {
    const res = await serveAsset(env, request, "/blog/index.html", {
      "Content-Type": HTML,
      "X-Robots-Tag": INDEX,
    });
    if (res) return res;
  }
  const blog = /^\/blog\/([^/]+)\/?$/i.exec(rawPath);
  if (blog) {
    let slug = blog[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // keep the raw value
    }
    // Rev L1: a decoded slug with a path separator or ".." could point
    // serveAsset at files outside /blog/ (e.g. ..%2F_cf%2Fpages%2Fapp).
    if (isUnsafeBlogSlug(slug)) {
      return new Response("Not found", {
        status: 404,
        headers: { "Content-Type": HTML, "X-Robots-Tag": INDEX },
      });
    }
    if (slug.endsWith(".html")) {
      return expressRedirect("/blog/" + slug.replace(".html", ""));
    }
    const res = await serveAsset(env, request, "/blog/" + slug + ".html", {
      "Content-Type": HTML,
      "X-Robots-Tag": INDEX,
    });
    if (res) return res;
    return new Response("Not found", {
      status: 404,
      headers: { "Content-Type": HTML, "X-Robots-Tag": INDEX },
    });
  }

  // 7. A static directory without its trailing slash -> 301 like serve-static.
  if (!rawPath.endsWith("/")) {
    const dirs = await knownDirectories(env, request);
    if (dirs.has(rawPath)) return directoryRedirect(rawPath + "/" + url.search);
  }

  return expressNotFound(method, rawPath);
}

// Replit's front end sends this on every response today; keep it.
const HSTS = "max-age=63072000; includeSubDomains";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const res = await handleRequest(request, env);
    if (res.headers.has("strict-transport-security")) return res;
    const out = new Response(res.body, res);
    out.headers.set("Strict-Transport-Security", HSTS);
    return out;
  },
};
