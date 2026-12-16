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
4. **First deploy** goes to `pulsekegel-site.<account>.workers.dev` only. Wren
   then runs `node scripts/cloudflare-parity.mjs --candidate https://pulsekegel-site.<account>.workers.dev`
   and Quinn reviews the results.
5. **Nameserver switch** (separate go): lower TTLs at Name.com ≥24 h ahead if
   not already 300, then set the two Cloudflare nameservers at Name.com. The
   site is still on Replit at this point. Test email to/from info@.
6. **Cutover** (separate go): attach custom domains `pulsekegel.com` and
   `www.pulsekegel.com` to the Worker (or uncomment `routes` in
   `wrangler.jsonc`), turn on *Always Use HTTPS*. Recommended: a free
   *Single Redirect* rule `www.pulsekegel.com/*` → `https://pulsekegel.com/${1}`
   (301, keep query) so www image/blog-file URLs redirect too; the Worker already
   redirects every www request it sees, but static files are served before the
   Worker runs.

## Rollback

Remove the Worker custom domains and restore apex/www A records to
`34.111.179.208` (DNS only). Full rollback: point Name.com back to
`ns1cny/ns2ckr/ns3jkl/ns4hny.name.com`.
