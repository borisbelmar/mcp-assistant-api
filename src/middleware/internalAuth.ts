import type { MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { env } from "../config/env.js";

export const internalAuthMiddleware: MiddlewareHandler = async (c, next) => {
  const key = c.req.header("X-Internal-Key");
  if (!key || key !== env.INTERNAL_API_KEY) {
    throw new HTTPException(401, { message: "Unauthorized" });
  }
  await next();
};
