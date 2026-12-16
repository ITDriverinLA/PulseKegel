/**
 * TEMPORARY: covers server/clientIpDiag.ts (SPEC-P10 README step 5).
 * Remove together with the diagnostic after the cutover check.
 */
import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { clientIpDiag } from "../clientIpDiag";
import { createRateLimiter } from "../security";

let server: Server;
let base = "";
let logSpy: jest.SpyInstance;
const savedFlag = process.env.LOG_CLIENT_IP_DIAG;

beforeAll(async () => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  // Same order as routes.ts: diagnostic, then the per-IP limiter, then the handler.
  const limiter = createRateLimiter({ maxRequests: 1, windowMs: 60_000 });
  app.post("/api/analytics", clientIpDiag, limiter, (req, res) => {
    if (!Array.isArray(req.body?.events)) {
      res.status(400).json({ error: "Invalid analytics request" });
      return;
    }
    res.json({ ok: true });
  });
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  if (savedFlag === undefined) delete process.env.LOG_CLIENT_IP_DIAG;
  else process.env.LOG_CLIENT_IP_DIAG = savedFlag;
});

beforeEach(() => {
  logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  logSpy.mockRestore();
});

const post = (xff: string, body = "{}") =>
  fetch(`${base}/api/analytics`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": xff,
      "cf-connecting-ip": "203.0.113.9",
      authorization: "Bearer should-not-be-logged",
    },
    body,
  });

const diagLines = () =>
  logSpy.mock.calls.filter((call) => call[0] === "[client-ip-diag]");

test("flag off: logs nothing", async () => {
  delete process.env.LOG_CLIENT_IP_DIAG;
  const res = await post("198.51.100.1");
  expect(res.status).toBe(400);
  expect(diagLines()).toHaveLength(0);
});

test("flag set to something other than 1: logs nothing", async () => {
  process.env.LOG_CLIENT_IP_DIAG = "true";
  await post("198.51.100.2");
  expect(diagLines()).toHaveLength(0);
});

test("flag on: logs req.ip, raw XFF, CF-Connecting-IP and req.ips, even on 400", async () => {
  process.env.LOG_CLIENT_IP_DIAG = "1";
  const res = await post("198.51.100.3, 192.0.2.50");
  expect(res.status).toBe(400);
  const lines = diagLines();
  expect(lines).toHaveLength(1);
  expect(JSON.parse(lines[0][1] as string)).toEqual({
    ip: "192.0.2.50",
    xff: "198.51.100.3, 192.0.2.50",
    cfConnectingIp: "203.0.113.9",
    ips: ["192.0.2.50"],
  });
  expect(lines[0][1]).not.toContain("should-not-be-logged");
});

test("flag on: a 429 from the rate limiter still logs", async () => {
  process.env.LOG_CLIENT_IP_DIAG = "1";
  // The limiter allows 1 request per IP per window; earlier tests used other IPs.
  await post("198.51.100.4");
  logSpy.mockClear();
  const res = await post("198.51.100.4");
  expect(res.status).toBe(429);
  expect(diagLines()).toHaveLength(1);
});
