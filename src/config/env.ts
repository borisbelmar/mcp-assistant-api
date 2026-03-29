import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("3001").transform(Number),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  MONGODB_URI: z.string().min(1),
  REDIS_URL: z.string().min(1),
  SESSION_TTL_SECONDS: z.string().default("86400").transform(Number),
  INTERNAL_API_KEY: z.string().min(1),
  ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-f]{64}$/i, "Must be a 64-char hex string (openssl rand -hex 32)"),
  JWT_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default("3600").transform(Number),
  JWT_REFRESH_TTL: z.string().default("86400").transform(Number),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_CALLBACK_URL: z.string().url(),
  ADMIN_EMAIL: z.string().email(),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  WEB_URL: z.string().url().default("http://localhost:5173"),
  MCP_SERVER_URL: z.string().url().default("http://localhost:3000"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

export const env = parsed.data;
