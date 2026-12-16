# pulsekegel.com on Cloudflare Workers (SPEC-P10 Phase 1)

Static site on Cloudflare's **free** Workers plan (Workers + static assets).
The Replit server keeps serving the API: this Worker forwards `/api/*` and
`/analytics*` to `https://pulse-kegal.replit.app` unchanged, so shipped apps
need no rebuild. **Nothing here is live until Ashley switches the nameservers
and attaches the custom domains.** Replit stays published and unchanged.

| File | What it does |
|---|---|
| `scripts/build-cloudflare-site.mjs` | Builds `cloudflare-site/dist/` (gitignored) from the same sources Express uses. Fetches full git history if the clone is shallow (blog dates). Fails if a page has != 1 Plausible snippet or a non-apex canonical. |
| `cloudflare-site/worker.ts` | Proxy, www → apex 301, Expo Go passthrough, Express-identical page routing, trailing slashes, X-Robots-Tag, 404s. |
| `wrangler.jsonc` | Worker + assets config. Custom domains are commented out until cutover. |
| `scripts/cloudflare-parity.mjs` | Compares a candidate (local or `*.workers.dev`) with the live site. |
| `server/siteFiles.ts` | sitemap.xml / llms.txt / robots.txt generators shared by Express and the static build. |

## Local check (no Cloudflare account, no login)

```sh
npm ci
node scripts/build-cloudflare-site.mjs
npx wrangler@4 dev --port 8787          # serves the Worker locally
node scripts/cloudflare-parity.mjs      # candidate http://127.0.0.1:8787 vs https://pulsekegel.com
```

The blog build rewrites dates in `blog-content/` and `static-build/blog/`
(same as the Replit build). Locally, `git checkout -- blog-content static-build`
afterwards; don't commit those changes from a Cloudflare build.

## Ashley's steps (in order; each is his own sign-in)

1. **Create a free Cloudflare account** (Free plan; no card needed for Workers Free).
2. **Add the zone** `pulsekegel.com` (Free plan) and let Cloudflare import the
   Name.com records. Check the import against the spec's list and add anything
   missing: apex A and www A `34.111.179.208` (**DNS only / grey cloud**), MX
   `5 mx1.hostinger.com` and `10 mx2.hostinger.com`, TXT SPF
   `v=spf1 include:_spf.mail.hostinger.com ~all`, `_dmarc` TXT, TXT
   `google-site-verification=…`, TXT `replit-verify=…`.
   Copy the values from Name.com, not from memory.
3. **Connect GitHub**: Workers & Pages → Create → Import a repository →
   `ITDriverinLA/PulseKegel` (authorize the Cloudflare GitHub app for this repo only).
   - Build command: `npm ci && node scripts/build-cloudflare-site.mjs`
   - Deploy command: `npx wrangler@4 deploy`
   - Build variable: `NODE_VERSION=22`
   - Production branch: `main` (only after this PR is merged; before that, use
     this branch for a preview).
   - **Auto-deploy must be on for the production branch** (Workers Builds
     redeploys on every push to `main`). See "Sitemap freshness" below.
4. **First deploy** goes to `pulsekegel-site.<account>.workers.dev` only. Wren
   then runs `node scripts/cloudflare-parity.mjs --candidate https://pulsekegel-site.<account>.workers.dev`
   and Quinn reviews the results.
   - **Result (Dec 16, 2026, `pulsekegel-site.ashmason-us.workers.dev`, main 1e5f36c):**
     146/174 identical; Quinn accepted. The 28 differences are all direct
     `/blog/*.html` file URLs (`/blog/index.html` and the post files) served as
     static assets with `content-type: text/html` instead of
     `text/html; charset=utf-8`. Bodies are byte-identical, every page declares
     `<meta charset="utf-8">`, and the clean URLs (`/blog/`, `/blog/<slug>`)
     match live. Known and accepted; not a cutover blocker. Double-encoded
     traversal paths (e.g. `/blog/..%2F..%2Fetc`) get 400 from Cloudflare before
     the Worker runs, where live returns 404/302 (also accepted).
5. **REQUIRED pre-cutover check: real client IP behind the Worker (Rev M1).**
   Do this on the `*.workers.dev` preview, **before** the nameserver switch
   in step 6.
   - **Result of the diagnostic (Dec 16, 2026, Wren):** `req.ip` collapses.
     With `trust proxy 1`, `req.ip` is always one of Replit's Google front-end
     hops (34.x), even for traffic sent straight to `pulse-kegal.replit.app`.
     Replit appends **3** hops after the real client:
     - direct: `X-Forwarded-For = <real client>, 34.117.x, 35.191.x, 34.50.x`
     - through the Worker: `X-Forwarded-For = <client>, <client again>, <Cloudflare egress 104.22.x>, 34.117.x, 35.191.x, 34.139.x`, and `CF-Connecting-IP` is the real client.

     So the live per-IP rate limits (`/api/analytics`, `/api/weekly-review`,
     `/api/sync/*`) already share a few Google buckets today, not only behind
     Cloudflare.

     The temporary `LOG_CLIENT_IP_DIAG` diagnostic from PR #42 did
     its job and is removed; the env var can be deleted (already removed from
     Replit).
   - **Fix (Torque app PR, through Rev):** `server/clientIp.ts` exports
     `getClientIp(req)`, and every rate limiter keys on it instead of `req.ip`.
     `trust proxy` stays at 1 and **must NOT be raised to 2**.
     1. If `PK_PROXY_SECRET` is set on Replit (at least 32 characters) and the
        request's `x-pk-proxy-secret` header matches it (constant-time), and
        `x-pk-client-ip` is a valid IP, use `x-pk-client-ip`. The Worker sets
        these two headers from `CF-Connecting-IP` on proxied requests, after
        deleting any `x-pk-*` headers the visitor sent.
     2. Otherwise use the `X-Forwarded-For` entry just before Replit's 3
        appended hops (index `len - 4`). Client-forged entries sit further
        left, so they are never picked. For direct traffic this is the real
        client. Override the hop count with `PK_TRUSTED_HOPS` (integer 1-5)
        only if Replit's hop count changes.
     3. Otherwise fall back to `req.ip`.
        If the secret is missing on either side, requests still work and use
        step 2, so the Replit and Worker sides can be configured in any order.
   - **Set the secret (Wren):** generate one random value of at least 32
     characters and put the same value in three places:
     - Replit Secrets, and the Production deployment's app secrets, as `PK_PROXY_SECRET`;
     - the Worker: `cd cloudflare-site && npx wrangler@4 secret put PK_PROXY_SECRET`
       (or Workers & Pages → the Worker → Settings → Variables and Secrets), then redeploy the Worker.
   - **Verify on the preview, after the Replit republish and the Worker redeploy:**
     from **two different networks** (for example home Wi-Fi and a phone on
     mobile data), send the same harmless request a few times and read the
     `X-RateLimit-Remaining` response header:
     ```sh
     curl -s -D - -o /dev/null -X POST \
       -H 'content-type: application/json' --data '{}' \
       https://pulsekegel-site.<account>.workers.dev/api/analytics | grep -i ratelimit
     ```
     (An empty body is rejected with 400 before any write; the rate limiter
     still counts it.)
     - **Pass:** on each network the remaining count goes down by 1 per
       request, and the other network's count is unaffected (it starts from
       its own full bucket, 60 per minute). Also repeat once straight to
       `https://pulse-kegal.replit.app/api/analytics`; it should count
       separately per network too.
     - **Fail:** the second network continues the first network's count
       (shared bucket), or the count does not move as expected. **Do not
       switch nameservers**; report back for a fix through Rev.
       Record the result (pass/fail, the remaining counts seen) for Quinn's review.
6. **Nameserver switch** (separate go): lower TTLs at Name.com ≥24 h ahead if
   not already 300, then set the two Cloudflare nameservers at Name.com. The
   site is still on Replit at this point. Test email to/from info@.
7. **Cutover** (separate go): attach custom domains `pulsekegel.com` and
   `www.pulsekegel.com` to the Worker (or uncomment `routes` in
   `wrangler.jsonc`), turn on *Always Use HTTPS*.
8. **REQUIRED at cutover: www → apex redirect rule for static files (Rev M2).**
   Static files (`/assets/*`, `/blog/<slug>.html`, `/favicon.png`,
   `/sounds/*`, images) are served before the Worker runs, so the Worker's
   www → apex 301 does not see them and www would return 200 for them.
   (`run_worker_first` is deliberately not widened: every asset request would
   then count against the free plan's 100k Worker requests per day.) Add the
   free **Single Redirect** rule (Rules → Overview → Create rule → Redirect
   Rule; the Free plan includes it):
   - Rule name: `www to apex`
   - When incoming requests match: *Custom filter expression*,
     `(http.host eq "www.pulsekegel.com")`
   - Then: URL redirect, **Dynamic**, expression
     `concat("https://pulsekegel.com", http.request.uri.path)`
   - Status code: **301**, **Preserve query string: on**
   - Deploy.
   Verify (each must be `301` with the apex `location`, query kept):
   ```sh
   curl -sI 'https://www.pulsekegel.com/favicon.png?x=1' | grep -iE '^(HTTP|location)'
   # HTTP/2 301
   # location: https://pulsekegel.com/favicon.png?x=1
   curl -sI 'https://www.pulsekegel.com/blog/?utm_source=t' | grep -iE '^(HTTP|location)'
   # HTTP/2 301
   # location: https://pulsekegel.com/blog/?utm_source=t
   curl -sI 'https://www.pulsekegel.com/assets/' | grep -iE '^(HTTP|location)'
   curl -sI 'https://pulsekegel.com/favicon.png' | grep -iE '^HTTP'   # 200, apex unchanged
   ```
   The Worker's own www branch stays as a backstop for non-asset paths.

## Sitemap freshness (Rev L2)

After this move, `/sitemap.xml` and `/llms.txt` are static files built at
deploy time. `/api/invalidate-sitemap-cache` is still forwarded to Replit, but
it **no longer changes the sitemap that visitors and search engines get**.
A new or edited blog post shows up in the sitemap only after the next Workers
Builds deploy. So Workers Builds must redeploy on **every push to `main`**,
including site commits made straight to `main`: keep automatic deployments
(auto-deploy on push) enabled for the production branch `main`, and check the
build ran after each push that adds or changes a post.

## Rollback

Remove the Worker custom domains and restore apex/www A records to
`34.111.179.208` (DNS only). Full rollback: point Name.com back to
`ns1cny/ns2ckr/ns3jkl/ns4hny.name.com`.
