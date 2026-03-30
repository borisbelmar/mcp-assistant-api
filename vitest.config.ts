import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      PORT: "3001",
      MONGODB_URI: "mongodb://localhost:27017/test",
      REDIS_URL: "redis://localhost:6379",
      INTERNAL_API_KEY: "test-internal-key",
      ENCRYPTION_KEY: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      JWT_SECRET: "test-jwt-secret-must-be-at-least-32-chars!",
      JWT_ACCESS_TTL: "3600",
      JWT_REFRESH_TTL: "86400",
      GOOGLE_CLIENT_ID: "test-google-client-id",
      GOOGLE_CLIENT_SECRET: "test-google-client-secret",
      GOOGLE_CALLBACK_URL: "http://localhost:3001/auth/google/callback",
      ADMIN_EMAIL: "admin@test.com",
      CORS_ORIGIN: "http://localhost:5173",
      WEB_URL: "http://localhost:5173",
      MCP_SERVER_URL: "http://localhost:3000",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      exclude: [
        "src/index.ts",
        "src/config/env.ts",
        "src/__tests__/**",
        "dist/**",
        "*.config.ts",
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});
