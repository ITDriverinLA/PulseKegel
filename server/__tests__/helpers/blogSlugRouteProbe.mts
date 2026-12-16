// Child process for blogSlugRoute.test.ts: boots the real Express routes on a
// random local port, requests PROBE_PATHS, prints one PROBE_RESULT line.
import express from "express";
import type { AddressInfo } from "node:net";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { registerRoutes } =
  require("../../routes.ts") as typeof import("../../routes");

const paths = JSON.parse(process.env.PROBE_PATHS || "[]") as string[];
const app = express();
const server = await registerRoutes(app);
await new Promise<void>((resolve) => {
  server.listen(0, "127.0.0.1", () => resolve());
});
const port = (server.address() as AddressInfo).port;
const out: Record<
  string,
  { status: number; location: string | null; body: string }
> = {};
for (const p of paths) {
  const res = await fetch(`http://127.0.0.1:${port}${p}`, {
    redirect: "manual",
  });
  out[p] = {
    status: res.status,
    location: res.headers.get("location"),
    body: await res.text(),
  };
}
console.log("PROBE_RESULT " + JSON.stringify(out));
server.close();
process.exit(0);
