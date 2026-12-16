/**
 * Blog slug safety (Rev L1 on PR #41).
 *
 * A blog slug names one file in static-build/blog or blog-content. Express
 * decodes route params, so "/blog/..%2F..%2Fsomething" arrives as
 * "../../something" and path.join() would walk out of the blog folder.
 * Used by the Express /blog/:slug route and the Cloudflare Worker so both
 * answer 404 for such slugs. Pure function, no imports.
 */
export function isUnsafeBlogSlug(slug: string): boolean {
  return slug.includes("/") || slug.includes("\\") || slug.includes("..");
}
