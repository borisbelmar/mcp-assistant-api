import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { errorHandler } from "../../middleware/errorHandler.js";

function buildApp() {
  const app = new Hono();
  app.get("/http-error", () => {
    throw new HTTPException(403, { message: "Forbidden" });
  });
  app.get("/generic-error", () => {
    throw new Error("Something went wrong");
  });
  app.onError(errorHandler);
  return app;
}

describe("errorHandler", () => {
  it("returns status and message from HTTPException", async () => {
    const app = buildApp();
    const res = await app.request("/http-error");
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toEqual({ error: "Forbidden" });
  });

  it("returns 500 for generic errors", async () => {
    const app = buildApp();
    const res = await app.request("/generic-error");
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body).toEqual({ error: "Internal Server Error" });
  });
});
