import { describe, it, expect, vi } from "vitest";

vi.mock("mongoose", async () => {
  const actual = await vi.importActual<typeof import("mongoose")>("mongoose");
  return {
    ...actual,
    default: { ...actual.default, connection: { readyState: 1 } },
  };
});

vi.mock("ioredis", () => ({
  Redis: vi.fn().mockImplementation(() => ({
    ping: vi.fn().mockResolvedValue("PONG"),
    on: vi.fn(),
    connect: vi.fn().mockResolvedValue(undefined),
  })),
}));

const { createApp } = await import("../app.js");

describe("createApp", () => {
  it("mounts /health route", async () => {
    const app = createApp();
    const res = await app.request("/health");
    expect(res.status).toBe(200);
  });

  it("returns 404 for unknown routes", async () => {
    const app = createApp();
    const res = await app.request("/nonexistent");
    expect(res.status).toBe(404);
  });

  it("handles CORS preflight", async () => {
    const app = createApp();
    const res = await app.request("/health", {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:5173" },
    });
    expect(res.status).toBe(204);
  });
});
