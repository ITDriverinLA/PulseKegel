import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import type { Request } from "express";

/**
 * Real client IP for per-visitor rate limiting (SPEC-P10 README step 5).
 *
 * Measured in production on Dec 16, 2026 (trust proxy 1):
 * - Direct to pulse-kegal.replit.app:
 *     XFF = "<real client>, 34.117.x, 35.191.x, 34.50.x", req.ip = 34.50.x
 *   Replit's front end appends 3 hops after the real client, so with
 *   trust proxy 1 every visitor's req.ip is one of a few Google hops.
 * - Through the Cloudflare Worker:
 *     XFF = "<client>, <client again>, <Cloudflare egress>, <3 Replit hops>"
 *   Here the entry just before Replit's hops is Cloudflare's egress, so the
 *   Worker instead sends the visitor IP in its own header with a shared secret.
 *
 * "trust proxy" is deliberately left at 1 and must never be raised to 2:
 * a direct caller of replit.app could then spoof req.ip via X-Forwarded-For.
 */

/** Hops Replit's front end appends to X-Forwarded-For after the real client. */
export const REPLIT_APPENDED_HOPS = 3;
const MIN_PROXY_SECRET_LENGTH = 32;

/** Lowercase-insensitive IPv4-mapped IPv6 (::ffff:a.b.c.d) -> a.b.c.d. */
export function normalizeIp(ip: string): string {
  const value = ip.trim();
  const m = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(value);
  if (m && isIP(m[1]) === 4) return m[1];
  return value;
}

function validIpOrNull(value: string | undefined | null): string | null {
  if (typeof value !== "string") return null;
  const normalized = normalizeIp(value);
  return isIP(normalized) ? normalized : null;
}

function headerValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value.join(", ");
  return value;
}

/** Constant-time compare that tolerates different lengths (compares sha256 digests). */
function secretsEqual(a: string, b: string): boolean {
  const da = createHash("sha256").update(a, "utf8").digest();
  const db = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(da, db);
}

/** Validated integer 1-5 from PK_TRUSTED_HOPS, else REPLIT_APPENDED_HOPS. */
export function trustedHops(
  raw: string | undefined = process.env.PK_TRUSTED_HOPS,
): number {
  if (raw === undefined) return REPLIT_APPENDED_HOPS;
  const trimmed = raw.trim();
  if (!/^[1-5]$/.test(trimmed)) return REPLIT_APPENDED_HOPS;
  return Number(trimmed);
}

function proxyHeaderIp(req: Request): string | null {
  const secret = process.env.PK_PROXY_SECRET;
  // A missing or too-short secret disables path (a); fall through to (b).
  if (!secret || secret.length < MIN_PROXY_SECRET_LENGTH) return null;
  const provided = req.headers["x-pk-proxy-secret"];
  if (typeof provided !== "string") return null;
  if (!secretsEqual(provided, secret)) return null;
  const ip = req.headers["x-pk-client-ip"];
  if (typeof ip !== "string") return null;
  return validIpOrNull(ip);
}

function forwardedForIp(req: Request, hops: number): string | null {
  const xff = headerValue(req.headers["x-forwarded-for"]);
  if (!xff) return null;
  const entries = xff
    .split(",")
    .map((e) => e.trim())
    .filter((e) => e.length > 0);
  if (entries.length < hops + 1) return null;
  // Spoofing: a client can only PREPEND entries to X-Forwarded-For. Each
  // proxy appends the address it received the connection from, to the right.
  // Replit's front end appends its own `hops` (measured: 3) entries at the
  // end, and the entry it appends for the real client is the address Replit
  // itself saw connect, i.e. index len - (hops + 1). Anything the client
  // forged sits further left and is never selected. (Behind the Worker this
  // entry is Cloudflare's egress IP, which is why the Worker uses path (a).)
  return validIpOrNull(entries[entries.length - (hops + 1)]);
}

export function getClientIp(req: Request): string {
  // (a) Trusted Cloudflare Worker: secret must match.
  const fromProxy = proxyHeaderIp(req);
  if (fromProxy) return fromProxy;
  // (b) Entry just before Replit's appended hops.
  const fromXff = forwardedForIp(req, trustedHops());
  if (fromXff) return fromXff;
  // (c) Last resort.
  return req.ip ?? "unknown";
}
