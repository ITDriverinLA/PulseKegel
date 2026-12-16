#!/usr/bin/env node
/**
 * Static build of pulsekegel.com for Cloudflare Workers static assets
 * (SPEC-P10 Phase 1). Owned by Wren (site).
 *
 *   npm ci && node scripts/build-cloudflare-site.mjs
 *
 * Writes cloudflare-site/dist/, which wrangler.jsonc serves. Nothing here
 * talks to Replit, Cloudflare or the database. The Metro/Expo export is NOT
 * run: Expo Go requests are proxied to Replit by cloudflare-site/worker.ts.
 *
 * Page HTML comes straight from the same sources Express uses, so there is
 * no copied text to drift:
 *   - server/staticContent.ts (/about, /app, /privacy)
 *   - server/templates/*.html (/, /music, /for-partners)
 *   - scripts/build-blog.js output (/blog/, /blog/:slug)
 *   - server/siteFiles.ts (/sitemap.xml, /llms.txt, /robots.txt)
 */
import { execSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { tsImport } from "tsx/esm/api";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "cloudflare-site", "dist");
const HIDDEN = path.join(OUT, "_cf");
const PAGES = path.join(HIDDEN, "pages");
const MAX_FILE_BYTES = 25 * 1024 * 1024; // Workers static assets per-file limit
const MAX_FILES = 20000; // Workers Free plan asset count limit
const PLAUSIBLE_RE = /<script[^>]+src="https:\/\/plausible\.io\/js\/[^"]+"/g;

function log(msg) {
  console.log("[cf-build] " + msg);
}
function fail(msg) {
  console.error("[cf-build] ERROR: " + msg);
  process.exit(1);
}

// 1. Blog dates come from git history (spec risk 3). A shallow clone silently
//    stamps every post with today's date, so make sure history is complete.
function ensureFullGitHistory() {
  let shallow;
  try {
    shallow = execSync("git rev-parse --is-shallow-repository", {
      encoding: "utf8",
    }).trim();
  } catch {
    fail("git is not available; blog dates need the full git history.");
  }
  if (shallow === "true") {
    log("shallow clone detected, running git fetch --unshallow ...");
    try {
      execSync("git fetch --unshallow --quiet", { stdio: "inherit" });
    } catch {
      fail("git fetch --unshallow failed; blog dates would be wrong.");
    }
    const again = execSync("git rev-parse --is-shallow-repository", {
      encoding: "utf8",
    }).trim();
    if (again === "true") fail("clone is still shallow after --unshallow.");
  }
  log("git history: full");
}

function copyDir(src, dest) {
  if (!fs.existsSync(src))
    fail("missing source folder " + path.relative(ROOT, src));
  fs.cpSync(src, dest, {
    recursive: true,
    // express.static ignores dotfiles; do the same.
    filter: (p) => !path.basename(p).startsWith("."),
  });
}

function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function walkDirs(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const p = path.join(dir, entry.name);
    out.push(p);
    walkDirs(p, out);
  }
  return out;
}

// tsx loads server/*.ts as CommonJS (the package has no "type": "module"),
// so the named exports may sit under .default.
function cjsInterop(mod) {
  return mod && mod.default && typeof mod.default === "object"
    ? { ...mod.default, ...mod }
    : mod;
}

async function main() {
  ensureFullGitHistory();

  // 2. Blog (same script Replit's build runs; strict mode on by default).
  log("building blog ...");
  execFileSync(process.execPath, ["scripts/build-blog.js"], {
    stdio: "inherit",
    env: process.env,
  });

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(PAGES, { recursive: true });

  // 3. Static files, in Express precedence order (later copies never
  //    overwrite earlier ones in practice; the folders do not overlap).
  copyDir(path.join(ROOT, "server", "public"), OUT); // favicon, images, screenshots
  copyDir(path.join(ROOT, "assets"), path.join(OUT, "assets")); // /assets/*
  copyDir(
    path.join(ROOT, "client", "assets", "sounds"),
    path.join(OUT, "sounds"),
  ); // /sounds/*
  copyDir(path.join(ROOT, "static-build", "blog"), path.join(OUT, "blog")); // /blog/*.html

  // 4. Pages served by Express routes. They live under the hidden /_cf/pages/
  //    folder; the Worker maps the public paths onto them.
  const staticContent = cjsInterop(
    await tsImport("../server/staticContent.ts", import.meta.url),
  );
  write(path.join(PAGES, "about.html"), staticContent.aboutPageHtml);
  write(path.join(PAGES, "app.html"), staticContent.appRedirectPageHtml);
  write(path.join(PAGES, "privacy.html"), staticContent.privacyPolicyHtml);

  const templates = path.join(ROOT, "server", "templates");
  fs.copyFileSync(
    path.join(templates, "music-page.html"),
    path.join(PAGES, "music.html"),
  );
  fs.copyFileSync(
    path.join(templates, "partners-page.html"),
    path.join(PAGES, "for-partners.html"),
  );

  // Landing page: the same placeholder replacement serveLandingPage() does
  // in server/index.ts, with the production host.
  let appName = "App Landing Page";
  try {
    appName =
      JSON.parse(fs.readFileSync(path.join(ROOT, "app.json"), "utf8")).expo
        ?.name || appName;
  } catch {
    // same fallback as getAppName()
  }
  const landing = fs
    .readFileSync(path.join(templates, "landing-page.html"), "utf8")
    .replace(/BASE_URL_PLACEHOLDER/g, "https://pulsekegel.com")
    .replace(/EXPS_URL_PLACEHOLDER/g, "pulsekegel.com")
    .replace(/APP_NAME_PLACEHOLDER/g, appName);
  write(path.join(PAGES, "index.html"), landing);

  // 5. sitemap.xml / llms.txt / robots.txt from the module Express uses.
  const siteFiles = cjsInterop(
    await tsImport("../server/siteFiles.ts", import.meta.url),
  );
  const posts = siteFiles.discoverBlogPosts([
    path.join(ROOT, "static-build", "blog"),
    path.join(ROOT, "blog-content"),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  write(path.join(OUT, "sitemap.xml"), siteFiles.buildSitemapXml(posts, today));
  write(path.join(OUT, "llms.txt"), siteFiles.buildLlmsTxt(posts));
  write(path.join(OUT, "robots.txt"), siteFiles.buildRobotsTxt());

  // Guard against the shallow-clone failure mode even if git lied.
  if (posts.length > 3 && posts.every((p) => p.lastmod === today)) {
    fail("every blog post has lastmod = today; git history is missing.");
  }

  // 6. Headers for files served directly (images, sounds, blog .html):
  //    Express sends X-Robots-Tag: index, follow on every non-/api response.
  write(
    path.join(OUT, "_headers"),
    "/*\n  X-Robots-Tag: index, follow\n  Strict-Transport-Security: max-age=63072000; includeSubDomains\n",
  );

  // 7. Folders, so the Worker can 301 "/dir" -> "/dir/" like serve-static.
  const dirs = walkDirs(OUT)
    .filter((d) => !d.startsWith(HIDDEN))
    .map((d) => "/" + path.relative(OUT, d).split(path.sep).join("/"));
  write(path.join(HIDDEN, "dirs.json"), JSON.stringify(dirs.sort()) + "\n");

  // 8. Checks: one Plausible snippet and an apex canonical (if any) per page,
  //    and the free-plan asset limits.
  const htmlFiles = [
    ...walk(PAGES),
    ...walk(path.join(OUT, "blog")).filter((f) => f.endsWith(".html")),
  ];
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, "utf8");
    const n = (html.match(PLAUSIBLE_RE) || []).length;
    if (n !== 1)
      fail(
        path.relative(OUT, f) +
          " has " +
          n +
          " Plausible snippets (expected 1)",
      );
    const canon = html.match(/<link[^>]+rel="canonical"[^>]*>/i);
    if (canon && !/href="https:\/\/pulsekegel\.com[/"]/.test(canon[0])) {
      fail(path.relative(OUT, f) + " canonical is not apex: " + canon[0]);
    }
  }
  const files = walk(OUT);
  if (files.length > MAX_FILES)
    fail(files.length + " files exceeds " + MAX_FILES);
  for (const f of files) {
    const size = fs.statSync(f).size;
    if (size > MAX_FILE_BYTES) fail(path.relative(OUT, f) + " is over 25 MiB");
  }

  log(
    "done: " +
      files.length +
      " files, " +
      htmlFiles.length +
      " HTML pages, " +
      posts.length +
      " blog posts -> " +
      path.relative(ROOT, OUT),
  );
}

main().catch((err) => fail(err && err.stack ? err.stack : String(err)));
