import { serve } from "@hono/node-server";
import { connectMongoDB } from "./db/mongoose.js";
import { redis } from "./db/redis.js";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

async function main() {
  await connectMongoDB();

  await redis.connect();
  console.log("Redis connected");

  const app = createApp();

  serve({ fetch: app.fetch, port: env.PORT }, () => {
    console.log(`mcp-assistant-api running on port ${env.PORT}`);
  });
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
