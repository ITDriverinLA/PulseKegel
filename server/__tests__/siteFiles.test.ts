import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  discoverBlogPosts,
} from "../siteFiles";

function makeBlogDirs() {
  const root = mkdtempSync(join(tmpdir(), "pk-sitefiles-"));
  const built = join(root, "static-build", "blog");
  const source = join(root, "blog-content");
  mkdirSync(built, { recursive: true });
  mkdirSync(source, { recursive: true });
  writeFileSync(
    join(built, "b-post.html"),
    '<!--lastmod:2026-04-15-->\n<title>B Post</title><meta name="description" content="About B">',
  );
  writeFileSync(join(built, "index.html"), "<!--lastmod:2026-01-01-->");
  writeFileSync(
    join(source, "b-post.html"),
    "<!--lastmod:2020-01-01-->\n<title>Old B</title>",
  );
  writeFileSync(
    join(source, "a-post.html"),
    "<!--lastmod:2026-03-01-->\n<title>A Post</title>",
  );
  return [built, source];
}

describe("siteFiles", () => {
  it("discovers posts sorted by slug, first directory wins, index skipped", () => {
    const posts = discoverBlogPosts(makeBlogDirs());
    expect(posts).toEqual([
      {
        slug: "a-post",
        lastmod: "2026-03-01",
        title: "A Post",
        description: "",
      },
      {
        slug: "b-post",
        lastmod: "2026-04-15",
        title: "B Post",
        description: "About B",
      },
    ]);
  });

  it("builds robots.txt exactly as served today", () => {
    expect(buildRobotsTxt()).toBe(
      "User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://pulsekegel.com/sitemap.xml\n\n# AI index: https://pulsekegel.com/llms.txt\n",
    );
  });

  it("builds a sitemap with apex URLs, the given date and blog lastmods", () => {
    const posts = discoverBlogPosts(makeBlogDirs());
    const xml = buildSitemapXml(posts, "2026-12-16");
    expect(
      xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset'),
    ).toBe(true);
    expect((xml.match(/<url>/g) || []).length).toBe(6 + posts.length);
    expect(xml).toContain(
      "<loc>https://pulsekegel.com/blog/b-post</loc>\n    <lastmod>2026-04-15</lastmod>",
    );
    expect(xml).toContain(
      "<loc>https://pulsekegel.com/</loc>\n    <lastmod>2026-12-16</lastmod>",
    );
    expect(xml).not.toContain("www.pulsekegel.com");
  });

  it("lists blog posts in llms.txt with descriptions", () => {
    const txt = buildLlmsTxt(discoverBlogPosts(makeBlogDirs()));
    expect(txt).toContain(
      "- Blog index: https://pulsekegel.com/blog\n- A Post: https://pulsekegel.com/blog/a-post\n- B Post: https://pulsekegel.com/blog/b-post (About B)\n",
    );
  });
});
