import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { internalAuthMiddleware } from "../../middleware/internalAuth.js";

function buildApp() {
  const app = new Hono();
  app.use("/protected/*", internalAuthMiddleware);
  app.get("/protected/resource", (c) => c.json({ ok: true }));
  return app;
}

describe("internalAuthMiddleware", () => {
  it("allows requests with a valid internal key", async () => {
    const app = buildApp();
    const res = await app.request("/protected/resource", {
      headers: { "X-Internal-Key": "test-internal-key" },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("rejects requests with wrong key", async () => {
    const app = buildApp();
    const res = await app.request("/protected/resource", {
      headers: { "X-Internal-Key": "wrong-key" },
    });
    expect(res.status).toBe(401);
  });

  it("rejects requests with no key", async () => {
    const app = buildApp();
    const res = await app.request("/protected/resource");
    expect(res.status).toBe(401);
  });
});
