import { rateLimit } from "express-rate-limit";
import { StatusCodes } from "http-status-codes";

// Create a rate limiter. `ttl` is in milliseconds.
export function rateLimiter(options: { limit: number; ttl: number }) {
  return rateLimit({
    windowMs: options.ttl,
    limit: options.limit, // Max number of requests per IP
    statusCode: StatusCodes.TOO_MANY_REQUESTS,
    message: {
      success: false,
      status: StatusCodes.TOO_MANY_REQUESTS,
      message: "Too many requests, please try again later",
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
}
