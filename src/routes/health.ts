import { Hono } from "hono";
import mongoose from "mongoose";
import { redis } from "../db/redis.js";

const health = new Hono();

health.get("/", async (c) => {
  const dbStatus =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  let redisStatus = "disconnected";
  try {
    await redis.ping();
    redisStatus = "connected";
  } catch {
    // redis not available
  }

  const status =
    dbStatus === "connected" && redisStatus === "connected" ? "ok" : "degraded";

  return c.json({ status, db: dbStatus, redis: redisStatus });
});

export { health };
