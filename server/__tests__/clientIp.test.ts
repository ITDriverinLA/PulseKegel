import type { Request } from "express";
import { getClientIp, normalizeIp, trustedHops } from "../clientIp";

// Made-up IPs in the same shapes Wren measured in production (Dec 16, 2026).
const SECRET = "s".repeat(40);
const OTHER_SECRET = "t".repeat(40);

type Headers = Record<string, string | string[] | undefined>;

function fakeReq(
  headers: Headers,
  ip: string | undefined = "34.50.0.9",
): Request {
  return { headers, ip } as unknown as Request;
}

const saved = {
  secret: process.env.PK_PROXY_SECRET,
  hops: process.env.PK_TRUSTED_HOPS,
};
function restore(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}
beforeEach(() => {
  delete process.env.PK_PROXY_SECRET;
  delete process.env.PK_TRUSTED_HOPS;
});
afterAll(() => {
  restore("PK_PROXY_SECRET", saved.secret);
  restore("PK_TRUSTED_HOPS", saved.hops);
});

// Direct to replit.app: "<real client>, 34.117.x, 35.191.x, 34.50.x"
const DIRECT_XFF = "198.51.100.23, 34.117.0.1, 35.191.0.2, 34.50.0.9";
// Through the Worker: "<client>, <client again>, <CF egress>, <3 Replit hops>"
const WORKER_XFF =
  "2001:db8:abcd::5, 2001:db8:abcd::5, 104.22.0.7, 34.117.0.1, 35.191.0.2, 34.139.0.8";

describe("getClientIp", () => {
  describe("(a) Worker proxy header", () => {
    it("uses x-pk-client-ip when the secret matches", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-proxy-secret": SECRET,
        "x-pk-client-ip": "2001:db8:abcd::5",
        "x-forwarded-for": WORKER_XFF,
      });
      expect(getClientIp(req)).toBe("2001:db8:abcd::5");
    });

    it("ignores the header when the secret is wrong", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-proxy-secret": OTHER_SECRET,
        "x-pk-client-ip": "203.0.113.99",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("ignores the header when a wrong secret has a different length", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-proxy-secret": "short",
        "x-pk-client-ip": "203.0.113.99",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("ignores the header when PK_PROXY_SECRET is not set", () => {
      const req = fakeReq({
        "x-pk-proxy-secret": SECRET,
        "x-pk-client-ip": "203.0.113.99",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("ignores the header when PK_PROXY_SECRET is shorter than 32 chars", () => {
      process.env.PK_PROXY_SECRET = "tooshort";
      const req = fakeReq({
        "x-pk-proxy-secret": "tooshort",
        "x-pk-client-ip": "203.0.113.99",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("ignores a spoofed x-pk-client-ip sent without the secret header", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-client-ip": "203.0.113.99",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("falls through to XFF when the header IP is invalid", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-proxy-secret": SECRET,
        "x-pk-client-ip": "not-an-ip",
        "x-forwarded-for": DIRECT_XFF,
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });

    it("normalizes an IPv4-mapped IPv6 header IP", () => {
      process.env.PK_PROXY_SECRET = SECRET;
      const req = fakeReq({
        "x-pk-proxy-secret": SECRET,
        "x-pk-client-ip": "::ffff:198.51.100.23",
      });
      expect(getClientIp(req)).toBe("198.51.100.23");
    });
  });

  describe("(b) X-Forwarded-For before Replit's hops", () => {
    it("returns the real client for Wren's direct shape", () => {
      expect(getClientIp(fakeReq({ "x-forwarded-for": DIRECT_XFF }))).toBe(
        "198.51.100.23",
      );
    });

    it("returns the Cloudflare egress for Wren's Worker shape (no secret)", () => {
      // Without the secret, Worker traffic shares Cloudflare egress IPs;
      // path (a) is what separates visitors behind the Worker.
      expect(
        getClientIp(fakeReq({ "x-forwarded-for": WORKER_XFF }, "34.139.0.8")),
      ).toBe("104.22.0.7");
    });

    it("ignores a client-prepended spoof entry", () => {
      const xff = "203.0.113.66, " + DIRECT_XFF;
      expect(getClientIp(fakeReq({ "x-forwarded-for": xff }))).toBe(
        "198.51.100.23",
      );
      const multi = "1.1.1.1, 2.2.2.2, 203.0.113.66, " + DIRECT_XFF;
      expect(getClientIp(fakeReq({ "x-forwarded-for": multi }))).toBe(
        "198.51.100.23",
      );
    });

    it("handles XFF delivered as an array", () => {
      expect(
        getClientIp(fakeReq({ "x-forwarded-for": DIRECT_XFF.split(", ") })),
      ).toBe("198.51.100.23");
    });

    it("normalizes an IPv4-mapped IPv6 XFF entry", () => {
      const xff = "::ffff:198.51.100.23, 34.117.0.1, 35.191.0.2, 34.50.0.9";
      expect(getClientIp(fakeReq({ "x-forwarded-for": xff }))).toBe(
        "198.51.100.23",
      );
    });

    it("falls back to req.ip when there are too few XFF entries", () => {
      expect(
        getClientIp(fakeReq({ "x-forwarded-for": "198.51.100.23, 34.50.0.9" })),
      ).toBe("34.50.0.9");
      expect(getClientIp(fakeReq({}))).toBe("34.50.0.9");
    });

    it("falls back to req.ip when the selected entry is not a valid IP", () => {
      const xff = "garbage, 34.117.0.1, 35.191.0.2, 34.50.0.9";
      expect(getClientIp(fakeReq({ "x-forwarded-for": xff }))).toBe(
        "34.50.0.9",
      );
    });

    it('falls back to "unknown" when req.ip is missing', () => {
      const req = { headers: {} } as unknown as Request;
      expect(getClientIp(req)).toBe("unknown");
    });

    it("honours PK_TRUSTED_HOPS", () => {
      process.env.PK_TRUSTED_HOPS = "2";
      // hops=2 -> index len-3
      expect(getClientIp(fakeReq({ "x-forwarded-for": DIRECT_XFF }))).toBe(
        "34.117.0.1",
      );
      process.env.PK_TRUSTED_HOPS = "4";
      const xff5 = "198.51.100.23, 10.0.0.1, 34.117.0.1, 35.191.0.2, 34.50.0.9";
      expect(getClientIp(fakeReq({ "x-forwarded-for": xff5 }))).toBe(
        "198.51.100.23",
      );
    });

    it("ignores an invalid PK_TRUSTED_HOPS and uses 3", () => {
      for (const bad of ["0", "6", "abc", "2.5", "-1", ""]) {
        process.env.PK_TRUSTED_HOPS = bad;
        expect(trustedHops()).toBe(3);
        expect(getClientIp(fakeReq({ "x-forwarded-for": DIRECT_XFF }))).toBe(
          "198.51.100.23",
        );
      }
    });
  });

  it("normalizeIp leaves other addresses alone", () => {
    expect(normalizeIp("::ffff:10.0.0.1")).toBe("10.0.0.1");
    expect(normalizeIp("2001:db8::1")).toBe("2001:db8::1");
    expect(normalizeIp("10.0.0.1")).toBe("10.0.0.1");
  });
});
