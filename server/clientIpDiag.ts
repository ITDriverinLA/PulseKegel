import type { RequestHandler } from "express";

/**
 * TEMPORARY diagnostic for the SPEC-P10 cutover gate
 * (cloudflare-site/README.md, step 5: real client IP behind the Worker).
 * Remove this file, its test, and its use in routes.ts after the check.
 *
 * Logs one line for POST /api/analytics only when
 * LOG_CLIENT_IP_DIAG === "1". It records req.ip, the raw X-Forwarded-For,
 * CF-Connecting-IP and req.ips, and nothing else: no body, no other header.
 * Mounted before the route's rate limiter so 429s and 400s still log.
 */
export const clientIpDiag: RequestHandler = (req, _res, next) => {
  if (process.env.LOG_CLIENT_IP_DIAG === "1") {
    console.log(
      "[client-ip-diag]",
      JSON.stringify({
        ip: req.ip,
        xff: req.get("x-forwarded-for") ?? null,
        cfConnectingIp: req.get("cf-connecting-ip") ?? null,
        ips: req.ips,
      }),
    );
  }
  next();
};
