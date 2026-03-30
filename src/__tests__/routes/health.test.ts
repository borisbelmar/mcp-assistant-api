import { describe, it, expect, vi } from "vitest";
import { Hono } from "hono";

// Mock mongoose connection state
vi.mock("mongoose", async () => {
  const actual = await vi.importActual<typeof import("mongoose")>("mongoose");
  return {
    ...actual,
    default: {
      ...actual.default,
      connection: { readyState: 1 },
    },
  };
});

// Mock Redis with a successful ping
vi.mock("ioredis", () => ({
  Redis: vi.fn().mockImplementation(() => ({
    ping: vi.fn().mockResolvedValue("PONG"),
    on: vi.fn(),
    connect: vi.fn().mockResolvedValue(undefined),
  })),
}));

// Import after mocks are set up
const { health } = await import("../../routes/health.js");

function buildApp() {
  const app = new Hono();
  app.route("/health", health);
  return app;
}

describe("GET /health", () => {
  it("returns ok when db and redis are connected", async () => {
    const res = await buildApp().request("/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.db).toBe("connected");
    expect(body.redis).toBe("connected");
  });

  it("returns degraded when mongoose readyState is not 1", async () => {
    // Temporarily override readyState
    const mongoose = await import("mongoose");
    const original = mongoose.default.connection.readyState;
    Object.defineProperty(mongoose.default.connection, "readyState", {
      value: 0,
      writable: true,
      configurable: true,
    });

    const res = await buildApp().request("/health");
    const body = await res.json();
    expect(body.db).toBe("disconnected");
    expect(body.status).toBe("degraded");

    // Restore
    Object.defineProperty(mongoose.default.connection, "readyState", {
      value: original,
      writable: true,
      configurable: true,
    });
  });

  it("returns degraded when redis ping throws", async () => {
    const { redis } = await import("../../db/redis.js");
    vi.spyOn(redis, "ping").mockRejectedValueOnce(new Error("Connection refused"));

    const res = await buildApp().request("/health");
    const body = await res.json();
    expect(body.redis).toBe("disconnected");
    expect(body.status).toBe("degraded");
  });
});
