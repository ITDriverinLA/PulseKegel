import worker, { handleRequest, type Env } from "../../cloudflare-site/worker";
import { isUnsafeBlogSlug } from "../blogSlug";

const ASSET_FILES: Record<string, { body: string; type: string }> = {
  "/_cf/pages/index.html": { body: "<html>home</html>", type: "text/html" },
  "/_cf/pages/about.html": { body: "<html>about</html>", type: "text/html" },
  "/_cf/pages/app.html": { body: "<html>app</html>", type: "text/html" },
  "/blog/index.html": { body: "<html>blog</html>", type: "text/html" },
  "/blog/kegels.html": { body: "<html>post</html>", type: "text/html" },
  "/sitemap.xml": { body: "<urlset/>", type: "application/xml" },
  "/_cf/dirs.json": { body: '["/screenshots"]', type: "application/json" },
};

function makeEnv(): Env {
  return {
    ORIGIN: "https://origin.example",
    ASSETS: {
      async fetch(input: Request | string) {
        const url = new URL(typeof input === "string" ? input : input.url);
        const f = ASSET_FILES[url.pathname];
        if (!f) return new Response("nf", { status: 404 });
        return new Response(f.body, { headers: { "content-type": f.type } });
      },
    },
  };
}

const realFetch = global.fetch;
let proxied: { url: string; method: string; headers: Headers; body: string }[] =
  [];

beforeEach(() => {
  proxied = [];
  global.fetch = (async (input: string, init: RequestInit) => {
    const body =
      init.body instanceof ReadableStream
        ? await new Response(init.body).text()
        : "";
    proxied.push({
      url: input,
      method: init.method || "GET",
      headers: new Headers(init.headers),
      body,
    });
    return new Response('{"ok":true}', {
      status: 401,
      headers: { "content-type": "application/json", "x-test": "1" },
    });
  }) as typeof fetch;
});
afterAll(() => {
  global.fetch = realFetch;
});

const req = (path: string, init?: RequestInit, host = "pulsekegel.com") =>
  new Request("https://" + host + path, init);

describe("cloudflare-site worker", () => {
  it("proxies /api/* with method, headers, query and body intact", async () => {
    const res = await handleRequest(
      req("/api/sync/push?x=1", {
        method: "POST",
        headers: {
          authorization: "Bearer abc",
          "content-type": "application/json",
          "cf-connecting-ip": "203.0.113.5",
        },
        body: '{"a":1}',
      }),
      makeEnv(),
    );
    expect(res.status).toBe(401);
    expect(res.headers.get("x-test")).toBe("1");
    expect(await res.text()).toBe('{"ok":true}');
    expect(proxied).toHaveLength(1);
    expect(proxied[0].url).toBe("https://origin.example/api/sync/push?x=1");
    expect(proxied[0].method).toBe("POST");
    expect(proxied[0].headers.get("authorization")).toBe("Bearer abc");
    expect(proxied[0].headers.get("x-forwarded-for")).toBe("203.0.113.5");
    expect(proxied[0].body).toBe('{"a":1}');
  });

  it("proxies /analytics and Expo Go manifest requests", async () => {
    await handleRequest(req("/analytics"), makeEnv());
    await handleRequest(
      req("/", { headers: { "expo-platform": "ios" } }),
      makeEnv(),
    );
    await handleRequest(
      req("/manifest", { headers: { "expo-platform": "android" } }),
      makeEnv(),
    );
    expect(proxied.map((p) => p.url)).toEqual([
      "https://origin.example/analytics",
      "https://origin.example/",
      "https://origin.example/manifest",
    ]);
  });

  it("redirects www to the apex with path and query", async () => {
    const res = await handleRequest(
      req("/blog/kegels?a=b", {}, "www.pulsekegel.com"),
      makeEnv(),
    );
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(
      "https://pulsekegel.com/blog/kegels?a=b",
    );
  });

  it("serves pages with and without a trailing slash and the right X-Robots-Tag", async () => {
    for (const p of ["/about", "/about/", "/ABOUT"]) {
      const res = await handleRequest(req(p), makeEnv());
      expect(res.status).toBe(200);
      expect(await res.text()).toBe("<html>about</html>");
      expect(res.headers.get("x-robots-tag")).toBe("index, follow");
      expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
    }
    const app = await handleRequest(req("/app/"), makeEnv());
    expect(app.headers.get("x-robots-tag")).toBe("noindex, follow");
    const home = await handleRequest(req("/"), makeEnv());
    expect(await home.text()).toBe("<html>home</html>");
  });

  it("matches Express blog routing", async () => {
    const blog = await handleRequest(req("/blog"), makeEnv());
    expect(blog.status).toBe(301);
    expect(blog.headers.get("location")).toBe("/blog/");
    expect(await (await handleRequest(req("/blog/"), makeEnv())).text()).toBe(
      "<html>blog</html>",
    );
    for (const p of ["/blog/kegels", "/blog/kegels/"]) {
      expect(await (await handleRequest(req(p), makeEnv())).text()).toBe(
        "<html>post</html>",
      );
    }
    const html = await handleRequest(req("/blog/missing.html"), makeEnv());
    expect(html.status).toBe(301);
    expect(html.headers.get("location")).toBe("/blog/missing");
    const missing = await handleRequest(req("/blog/missing"), makeEnv());
    expect(missing.status).toBe(404);
    expect(await missing.text()).toBe("Not found");
  });

  it("sets the Express content type on sitemap.xml", async () => {
    const res = await handleRequest(req("/sitemap.xml"), makeEnv());
    expect(res.headers.get("content-type")).toBe(
      "application/xml; charset=utf-8",
    );
  });

  it("returns the Express 404 page, hides /_cf/, and 301s known folders", async () => {
    const nf = await handleRequest(req("/nope"), makeEnv());
    expect(nf.status).toBe(404);
    expect(await nf.text()).toContain("<pre>Cannot GET /nope</pre>");
    const hidden = await handleRequest(req("/_cf/pages/app.html"), makeEnv());
    expect(hidden.status).toBe(404);
    const dir = await handleRequest(req("/screenshots"), makeEnv());
    expect(dir.status).toBe(301);
    expect(dir.headers.get("location")).toBe("/screenshots/");
  });

  it("adds HSTS like the current host", async () => {
    const res = await worker.fetch(req("/about"), makeEnv());
    expect(res.headers.get("strict-transport-security")).toBe(
      "max-age=63072000; includeSubDomains",
    );
  });
  it("404s a decoded blog slug containing /, \\ or .. (Rev L1)", async () => {
    const bad = [
      "/blog/..%2F_cf%2Fpages%2Fapp",
      "/blog/..%2f_cf%2fpages%2fapp/",
      "/blog/%2e%2e%2f_cf%2fpages%2fapp",
      "/blog/..%5C_cf%5Cpages%5Capp",
      "/blog/..%2F_cf%2Fpages%2Fapp.html",
    ];
    for (const p of bad) {
      const res = await handleRequest(req(p), makeEnv());
      expect([p, res.status]).toEqual([p, 404]);
      expect(await res.text()).toBe("Not found");
    }
    // Normal posts still resolve.
    expect(
      await (await handleRequest(req("/blog/kegels"), makeEnv())).text(),
    ).toBe("<html>post</html>");
  });
});

describe("isUnsafeBlogSlug", () => {
  it("flags path separators and dot-dot, allows real slugs", () => {
    for (const s of ["../x", "a/b", "a\\b", "..", "kegels.html/.."]) {
      expect([s, isUnsafeBlogSlug(s)]).toEqual([s, true]);
    }
    for (const s of [
      "kegels",
      "best-kegel-app-for-men",
      "3-minute-pelvic-floor-routine-men",
      "missing.html",
      ".hidden",
    ]) {
      expect([s, isUnsafeBlogSlug(s)]).toEqual([s, false]);
    }
  });
});

describe("cloudflare-site worker: proxy client-IP headers (SPEC-P10 step 5)", () => {
  const WORKER_SECRET = "w".repeat(40);
  const spoofed = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "cf-connecting-ip": "203.0.113.5",
      "x-pk-client-ip": "192.0.2.66",
      "x-pk-proxy-secret": "visitor-guess",
    },
    body: "{}",
  };

  it("strips visitor-sent x-pk-* headers and omits them when no secret is set", async () => {
    for (const path of ["/api/analytics", "/analytics/event"]) {
      await handleRequest(req(path, spoofed), makeEnv());
    }
    expect(proxied).toHaveLength(2);
    for (const p of proxied) {
      expect(p.headers.has("x-pk-client-ip")).toBe(false);
      expect(p.headers.has("x-pk-proxy-secret")).toBe(false);
    }
  });

  it("replaces visitor-sent x-pk-* headers with CF-Connecting-IP and the secret when set", async () => {
    const env = { ...makeEnv(), PK_PROXY_SECRET: WORKER_SECRET };
    for (const path of [
      "/api/analytics",
      "/api/sync/auth",
      "/analytics/event",
    ]) {
      await handleRequest(req(path, spoofed), env);
    }
    expect(proxied).toHaveLength(3);
    for (const p of proxied) {
      expect(p.headers.get("x-pk-client-ip")).toBe("203.0.113.5");
      expect(p.headers.get("x-pk-proxy-secret")).toBe(WORKER_SECRET);
      expect(p.headers.get("x-forwarded-for")).toBe("203.0.113.5");
    }
  });

  it("strips visitor-sent x-pk-* headers on proxied Expo manifest requests too", async () => {
    await handleRequest(
      req("/", { headers: { ...spoofed.headers, "expo-platform": "ios" } }),
      makeEnv(),
    );
    expect(proxied).toHaveLength(1);
    expect(proxied[0].headers.has("x-pk-client-ip")).toBe(false);
    expect(proxied[0].headers.has("x-pk-proxy-secret")).toBe(false);
  });
});
