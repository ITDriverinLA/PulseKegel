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
   in step 6. Express runs `trust proxy 1` and keys the per-IP rate limits
   (`/api/analytics`, `/api/weekly-review`) on `req.ip`. The Worker sends
   `X-Forwarded-For: <CF-Connecting-IP>`. If Replit's front end then appends
   the Worker's egress IP, `req.ip` becomes a Cloudflare address and every
   user shares a few rate-limit buckets (dropped analytics, false 429s).
   This PR does not change the Express trust logic.
   1. Express does not log `req.ip` today. To see it, Torque adds a tiny,
      temporary, env-gated diagnostic in his app PR (through Rev): only when
      an env var such as `LOG_CLIENT_IP_DIAG=1` is set on Replit, log
      `req.ip` and the raw `X-Forwarded-For` header for `POST /api/analytics`.
      It is removed again after the check. Nothing is added in this PR.
   2. Send one harmless request through the preview from **two different
      networks** (for example home Wi-Fi, and a phone on mobile data), and
      note each network's public IP (`curl -s https://www.cloudflare.com/cdn-cgi/trace | grep '^ip='`):
      ```sh
      curl -s -o /dev/null -w '%{http_code}\n' -X POST \
        -H 'content-type: application/json' --data '{}' \
        https://pulsekegel-site.<account>.workers.dev/api/analytics
      ```
      (An empty body is rejected before any write.)
   3. In the Replit logs, compare `req.ip` and the raw XFF for those two
      requests with the two public IPs. Also send the same request straight
      to `https://pulse-kegal.replit.app/api/analytics` from one network as a
      baseline.
   - **Pass:** `req.ip` is the real client IP for each request, and the two
     networks show two different `req.ip` values.
   - **Fail (collapsed):** `req.ip` is a Cloudflare IP or the same value for
     both networks. **Do not switch nameservers** until a server fix lands
     through Torque's app PR and Rev's review. The fix: the Worker sends the
     visitor's IP (`CF-Connecting-IP`) in its own header, together with a
     shared-secret header, and Express uses that IP for rate limiting only
     when the secret matches. Callers that reach `pulse-kegal.replit.app`
     directly cannot supply the secret, so they still cannot spoof their IP.
     **`trust proxy` must NOT be raised to 2:** anyone calling
     `replit.app` directly could then spoof their IP through
     `X-Forwarded-For`. Then repeat this check.
   Record the result (pass/fail, the IPs seen) for Quinn's review.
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
