#!/usr/bin/env node
/**
 * Parity check for the Cloudflare build of pulsekegel.com (SPEC-P10 1.6).
 *
 *   node scripts/cloudflare-parity.mjs [--candidate http://127.0.0.1:8787] [--reference https://pulsekegel.com]
 *
 * Compares status, Location, Content-Type, X-Robots-Tag, WWW-Authenticate and
 * a SHA-256 of the body for every route the Express server serves, then checks
 * that each HTML page on the candidate has exactly one Plausible snippet and an
 * apex canonical. Run "node scripts/build-cloudflare-site.mjs" first so the
 * asset list (cloudflare-site/dist) is current.
 *
 * Safe against production: only GETs, plus API calls that are rejected before
 * any write (invalid analytics body, missing/invalid tokens). It never calls
 * /api/weekly-review (spends AI credit) and never sends real analytics events.
 * Exit code 1 if anything differs.
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import crypto from "node:crypto";
import { Buffer } from "node:buffer";

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const CANDIDATE = arg("--candidate", "http://127.0.0.1:8787").replace(
  /\/$/,
  "",
);
const REFERENCE = arg("--reference", "https://pulsekegel.com").replace(
  /\/$/,
  "",
);
const DIST = path.join(process.cwd(), "cloudflare-site", "dist");
const HEADERS = [
  "location",
  "content-type",
  "x-robots-tag",
  "www-authenticate",
];
// Only compared against a production-like (https) candidate; wrangler dev is plain http.
const HTTPS_HEADERS = ["strict-transport-security"];
const PLAUSIBLE_RE = /<script[^>]+src="https:\/\/plausible\.io\/js\/[^"]+"/g;

function request(base, { path: p, method = "GET", headers = {}, body }) {
  const url = new URL(base + p);
  const mod = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = mod.request(
      url,
      {
        method,
        headers: { "user-agent": "pk-cloudflare-parity/1", ...headers },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const buf = Buffer.concat(chunks);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: buf,
            sha: sha(buf),
          });
        });
      },
    );
    req.setTimeout(60000, () => req.destroy(new Error("timeout " + p)));
    req.on("error", reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

// scripts/server-build.js stamps an AUTO-GENERATED comment banner (sometimes
// twice) at the top of server_dist/templates/*.html, which Express serves for
// /music and /for-partners. The Cloudflare build serves the source template,
// so ignore leading banner comments when comparing bodies.
const BANNER_RE = /^(?:<!-- AUTO-GENERATED[\s\S]*?-->\n)+/;
function stripBanner(buf) {
  const s = buf.toString("utf8");
  return BANNER_RE.test(s)
    ? Buffer.from(s.replace(BANNER_RE, ""), "utf8")
    : null;
}
function sha(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16);
}

function norm(v) {
  return v === undefined
    ? ""
    : String(v).toLowerCase().replace(/\s+/g, " ").trim();
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

async function main() {
  const checks = [];
  const add = (p, opts = {}) => checks.push({ path: p, ...opts });

  // Pages and their trailing-slash variants.
  for (const p of [
    "/",
    "/about",
    "/about/",
    "/app",
    "/app/",
    "/privacy",
    "/privacy/",
    "/music",
    "/music/",
    "/for-partners",
    "/for-partners/",
  ])
    add(p, { page: true });
  add("/blog"); // 301 -> /blog/
  add("/blog/", { page: true });
  add("/blog/index.html", { page: true });
  for (const p of ["/sitemap.xml", "/llms.txt", "/robots.txt"]) add(p);

  // Every blog post, from the live sitemap, in all three URL shapes.
  const sm = await request(REFERENCE, { path: "/sitemap.xml" });
  const slugs = [
    ...sm.body
      .toString("utf8")
      .matchAll(/<loc>https:\/\/pulsekegel\.com\/blog\/([^<]+)<\/loc>/g),
  ].map((m) => m[1]);
  for (const s of slugs) {
    add("/blog/" + s, { page: true });
    add("/blog/" + s + "/");
    add("/blog/" + s + ".html");
  }

  // Every static asset in the build (images, screenshots, /assets, /sounds).
  if (fs.existsSync(DIST)) {
    for (const f of walk(DIST)) {
      const rel = "/" + path.relative(DIST, f).split(path.sep).join("/");
      if (
        rel.startsWith("/_cf/") ||
        rel === "/_headers" ||
        rel.startsWith("/blog/")
      )
        continue;
      if (["/sitemap.xml", "/llms.txt", "/robots.txt"].includes(rel)) continue;
      add(encodeURI(rel));
    }
  } else {
    console.warn(
      "cloudflare-site/dist missing: asset checks skipped (run the build first)",
    );
  }

  // 404s and directory redirects.
  for (const p of [
    "/nope",
    "/blog/nope",
    "/blog/nope.html",
    "/about.html",
    "/index.html",
    "/manifest",
    "/screenshots",
    "/sounds/breathwork",
    "/assets",
    "/_cf/pages/app.html",
  ])
    add(p);

  // Backend through the proxy (all rejected before any write).
  add("/api/version-check");
  add("/api/analytics", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: '{"bad":true}',
    label: "POST /api/analytics invalid body",
  });
  add("/api/analytics", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not json",
    label: "POST /api/analytics malformed JSON",
  });
  add("/api/sync/pull", { label: "GET /api/sync/pull no token" });
  add("/api/sync/delete", {
    method: "DELETE",
    label: "DELETE /api/sync/delete no token",
  });
  add("/api/invalidate-sitemap-cache", {
    method: "POST",
    headers: { authorization: "Bearer parity-check-invalid" },
    label: "POST /api/invalidate-sitemap-cache bad token",
  });
  add("/analytics", { label: "GET /analytics (no auth)" });
  add("/", {
    headers: { "expo-platform": "ios" },
    label: "GET / expo-platform: ios",
    ignoreBody: true,
  });

  const results = [];
  let i = 0;
  async function worker() {
    while (i < checks.length) {
      const c = checks[i++];
      const opts = {
        path: c.path,
        method: c.method,
        headers: c.headers,
        body: c.body,
      };
      const [a, b] = await Promise.all([
        request(CANDIDATE, opts),
        request(REFERENCE, opts),
      ]);
      const diffs = [];
      if (a.status !== b.status)
        diffs.push("status " + a.status + " vs " + b.status);
      const hs = CANDIDATE.startsWith("https:")
        ? [...HEADERS, ...HTTPS_HEADERS]
        : HEADERS;
      for (const h of hs) {
        if (norm(a.headers[h]) !== norm(b.headers[h]))
          diffs.push(
            h +
              ' "' +
              (a.headers[h] ?? "") +
              '" vs "' +
              (b.headers[h] ?? "") +
              '"',
          );
      }
      let note = "";
      if (!c.ignoreBody && a.sha !== b.sha) {
        const sa = stripBanner(a.body) || a.body;
        const sb = stripBanner(b.body) || b.body;
        if (sha(sa) === sha(sb))
          note =
            " (identical apart from the server-build AUTO-GENERATED comment)";
      }
      if (!c.ignoreBody && a.sha !== b.sha && !note)
        diffs.push(
          "body " +
            a.sha +
            " (" +
            a.body.length +
            "B) vs " +
            b.sha +
            " (" +
            b.body.length +
            "B)",
        );
      if (c.page && a.status === 200) {
        const html = a.body.toString("utf8");
        const n = (html.match(PLAUSIBLE_RE) || []).length;
        if (n !== 1) diffs.push("plausible snippets: " + n);
        const canon = html.match(
          /<link[^>]+rel="canonical"[^>]*href="([^"]+)"/i,
        );
        if (!canon) diffs.push("no canonical");
        else if (!canon[1].startsWith("https://pulsekegel.com"))
          diffs.push("canonical not apex: " + canon[1]);
      }
      results.push({
        label: (c.label || (c.method || "GET") + " " + c.path) + note,
        status: a.status,
        diffs,
      });
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);

  // www -> apex (only testable directly against a local candidate via Host).
  if (/^http:\/\/(127\.0\.0\.1|localhost)/.test(CANDIDATE)) {
    const w = await request(CANDIDATE, {
      path: "/about?x=1",
      headers: { host: "www.pulsekegel.com" },
    });
    const ok =
      w.status === 301 &&
      w.headers.location === "https://pulsekegel.com/about?x=1";
    results.push({
      label: "GET www.pulsekegel.com/about?x=1 -> 301 apex",
      status: w.status,
      diffs: ok ? [] : ["got " + w.status + " " + (w.headers.location || "")],
    });
  }

  results.sort((x, y) => x.label.localeCompare(y.label));
  const bad = results.filter((r) => r.diffs.length);
  for (const r of results)
    console.log(
      (r.diffs.length ? "DIFF " : "ok   ") +
        r.status +
        " " +
        r.label +
        (r.diffs.length ? "  -> " + r.diffs.join("; ") : ""),
    );
  console.log(
    "\n" +
      results.length +
      " checks, " +
      (results.length - bad.length) +
      " identical, " +
      bad.length +
      " different (candidate " +
      CANDIDATE +
      " vs reference " +
      REFERENCE +
      ")",
  );
  process.exit(bad.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
