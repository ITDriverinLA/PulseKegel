/**
 * Rev L1: Express /blog/:slug must 404 a decoded slug that contains "/",
 * "\\" or "..", instead of letting path.join() walk out of the blog folder.
 *
 * routes.ts pulls in ESM-only packages that Jest's CommonJS runtime cannot
 * load, so the real server routes run in a tsx child process
 * (helpers/blogSlugRouteProbe.mts) with dummy DB/OpenAI settings, and this
 * test checks the responses it reports.
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";

type Probe = Record<
  string,
  { status: number; location: string | null; body: string }
>;

const PATHS = [
  "/blog/best-kegel-app-for-men",
  "/blog/..%2F..%2Fpackage",
  "/blog/..%2F..%2Fblog-content%2Findex",
  "/blog/%2e%2e%2f%2e%2e%2fpackage",
  "/blog/..%5C..%5Cpackage",
  "/blog/..%2F..%2Fpackage.html",
  "/blog/nope",
  "/blog/nope.html",
];

let results: Probe = {};

beforeAll(() => {
  const probe = join(__dirname, "helpers", "blogSlugRouteProbe.mts");
  const run = spawnSync(
    process.execPath,
    [join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs"), probe],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 60000,
      env: {
        ...process.env,
        DATABASE_URL:
          process.env.DATABASE_URL || "postgres://test:test@127.0.0.1:1/test",
        AI_INTEGRATIONS_OPENAI_API_KEY:
          process.env.AI_INTEGRATIONS_OPENAI_API_KEY || "dummy",
        PROBE_PATHS: JSON.stringify(PATHS),
      },
    },
  );
  const line = (run.stdout || "")
    .split("\n")
    .find((l) => l.startsWith("PROBE_RESULT "));
  if (!line) {
    throw new Error("probe failed: " + (run.stderr || "") + (run.stdout || ""));
  }
  results = JSON.parse(line.slice("PROBE_RESULT ".length)) as Probe;
});

describe("Express /blog/:slug", () => {
  it("serves a real post", () => {
    expect(results["/blog/best-kegel-app-for-men"].status).toBe(200);
    expect(results["/blog/best-kegel-app-for-men"].body).toContain("<html");
  });

  it("404s decoded slugs that escape the blog folder", () => {
    for (const p of PATHS.filter((p) => p.includes("%"))) {
      expect([p, results[p].status]).toEqual([p, 404]);
      expect(results[p].body).toBe("Not found");
    }
  });

  it("still 404s an unknown plain slug and redirects .html", () => {
    expect(results["/blog/nope"].status).toBe(404);
    expect(results["/blog/nope.html"].status).toBe(301);
    expect(results["/blog/nope.html"].location).toBe("/blog/nope");
  });
});
