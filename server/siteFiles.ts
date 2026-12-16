/**
 * Shared generators for the site's text files (/sitemap.xml, /llms.txt,
 * /robots.txt) and blog post discovery.
 *
 * Used by BOTH the Express server (server/routes.ts) and the Cloudflare static
 * build (scripts/build-cloudflare-site.mjs, SPEC-P10 Phase 1) so the two
 * outputs cannot drift. Pure functions only: no Express, no database.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads the lastmod date from a blog HTML file's first-line comment.
 * Blog posts must include `<!--lastmod:YYYY-MM-DD-->` as the very first line
 * (no leading whitespace or BOM) for the date to be picked up.
 * Falls back to filesystem mtime if the comment is absent or malformed.
 *
 * Example first line of a blog post:
 *   <!--lastmod:2026-04-15-->
 */
export function readLastmod(filePath: string): string {
  try {
    const firstLine = readFileSync(filePath, "utf8").split("\n")[0].trim();
    const match = firstLine.match(/^<!--lastmod:(\d{4}-\d{2}-\d{2})-->$/);
    if (match) return match[1];
  } catch {
    // fall through to mtime
  }
  return statSync(filePath).mtime.toISOString().slice(0, 10);
}

export type BlogPost = {
  slug: string;
  lastmod: string;
  title: string;
  description: string;
};

/** Extracts the <title> text from a blog HTML file, falling back to the slug. */
function readBlogTitle(filePath: string, slug: string): string {
  try {
    const html = readFileSync(filePath, "utf8");
    const match = html.match(/<title>([^<]+)<\/title>/i);
    if (match) return match[1].trim();
  } catch {
    // fall through to slug fallback
  }
  return slug;
}

/** Extracts the <meta name="description"> content from a blog HTML file, returning empty string if absent. */
function readBlogDescription(filePath: string): string {
  try {
    const html = readFileSync(filePath, "utf8");
    // Walk each <meta ...> tag individually so attribute order doesn't matter.
    const metaTagRegex = /<meta\s+[^>]+>/gi;
    let tag: RegExpExecArray | null;
    while ((tag = metaTagRegex.exec(html)) !== null) {
      const t = tag[0];
      // Only process tags whose name attribute is exactly "description".
      if (!/\bname=(?:"description"|'description')/i.test(t)) continue;
      // Extract content using delimiter-safe patterns (double-quote then single-quote).
      const dq = t.match(/\bcontent="([^"]*)"/i);
      if (dq) return dq[1].trim();
      const sq = t.match(/\bcontent='([^']*)'/i);
      if (sq) return sq[1].trim();
    }
  } catch {
    // fall through
  }
  return "";
}

/**
 * Scans the given blog directories (first match wins per slug) and returns
 * every post sorted by slug. index.html is skipped.
 */
export function discoverBlogPosts(blogDirs: string[]): BlogPost[] {
  const seen = new Set<string>();
  const slugs: BlogPost[] = [];
  for (const dir of blogDirs) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".html") || f === "index.html") continue;
      const slug = f.replace(/\.html$/, "");
      if (seen.has(slug)) continue;
      seen.add(slug);
      const filePath = join(dir, f);
      slugs.push({
        slug,
        lastmod: readLastmod(filePath),
        title: readBlogTitle(filePath, slug),
        description: readBlogDescription(filePath),
      });
    }
  }
  slugs.sort((a, b) => a.slug.localeCompare(b.slug));
  return slugs;
}

/** Body of /llms.txt. */
export function buildLlmsTxt(posts: BlogPost[]): string {
  const blogLines = [
    "- Blog index: https://pulsekegel.com/blog",
    ...posts.map(({ slug, title, description }) => {
      const suffix = description ? ` (${description})` : "";
      return `- ${title}: https://pulsekegel.com/blog/${slug}${suffix}`;
    }),
  ].join("\n");

  return `# PulseKegel

> PulseKegel is an iOS and Android app that guides men and women through daily pelvic floor (Kegel) workouts using a 12-week progressive program, real-time visual cues, and haptic feedback. Workouts take 5–10 minutes a day with no equipment.

## App

- Platforms: iOS (https://apps.apple.com/us/app/pulsekegel/id6758308054) and Android (https://play.google.com/store/apps/details?id=com.pulsekegel.app)
- Free 7-day trial, then subscription

## Program Structure

- 12-week program divided into four phases: Control (weeks 1–2), Strength (weeks 3–6), Power (weeks 7–10), Maintenance (weeks 11–12)
- 7 exercise types: slow holds, quick flicks, elevator kegels, reverse kegels, contract-relax, breathing coordination, block rests
- Rest days include optional 5-minute guided breathwork sessions (Calm & Reset, Energize & Focus, Pelvic Floor Connect)
- Workouts: 3–10 minutes depending on week

## Key Features

- Real-time SQUEEZE / REST / BREATHE visual cues with LED power bar and circular progress ring
- Haptic feedback tuned per exercise type and intensity
- Progress tracking: streak counter, calendar view, 19 achievement badges
- AI-generated weekly progress insights
- Configurable daily reminder notifications
- Recovery mode for reduced-intensity sessions
- Sound effects and optional ambient audio during workouts
- Light and dark themes

## Who It Is For

- Men who want to improve bladder control, core coordination, or recovery after prostate surgery
- Men who have never been shown how to locate or train the pelvic floor
- Women who want guided pelvic floor training with female anatomy instruction
- Partners who want to understand why pelvic floor training matters for men
- Anyone following a structured, progressive approach to pelvic floor fitness

## Blog & Resources

${blogLines}

## Links

- Website: https://pulsekegel.com/
- About: https://pulsekegel.com/about
- Partner guide: https://pulsekegel.com/for-partners
- Privacy policy: https://pulsekegel.com/privacy
- Sitemap: https://pulsekegel.com/sitemap.xml
`;
}

/** Body of /robots.txt. */
export function buildRobotsTxt(): string {
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://pulsekegel.com/sitemap.xml

# AI index: https://pulsekegel.com/llms.txt
`;
}

/**
 * Body of /sitemap.xml. today is YYYY-MM-DD: the request date on Express,
 * the build date on Cloudflare.
 */
export function buildSitemapXml(posts: BlogPost[], today: string): string {
  const staticUrls = `  <url>
    <loc>https://pulsekegel.com/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://pulsekegel.com/about</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://pulsekegel.com/privacy</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://pulsekegel.com/blog/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://pulsekegel.com/music</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://pulsekegel.com/for-partners</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;

  const blogUrls = posts
    .map(
      ({ slug, lastmod }) => `  <url>
    <loc>https://pulsekegel.com/blog/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}
${blogUrls}
</urlset>`;
}
