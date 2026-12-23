import "reflect-metadata";

// Only ts-node (running src/*.ts) needs the "@/" alias at runtime. The build rewrites "@/" imports to relative
// paths (tsc-alias), so the compiled code must not load module-alias: it looks for a package.json at startup,
// which serverless bundles (Vercel) do not include.
if (__filename.endsWith(".ts")) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("module-alias").addAliases({ "@": __dirname });
}

import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config";
import { TTL } from "./enums";
import {
  consoleRequestLogger,
  errorHandler,
  methodChecker,
  rateLimiter,
  routeNotFound,
} from "./middlewares";
import { appRouter } from "./routes";

// Initialize an express app. It is exported so a serverless host (Vercel) can use it without listening on a port.
export const app = express();

// Behind a hosting proxy the client IP comes from X-Forwarded-For (needed for per-IP rate limits)
if (config.isProduction) app.set("trust proxy", 1);

app.use(rateLimiter({ limit: 100, ttl: TTL.IN_A_MINUTE * 1000 })); // 100 requests per minute per IP

// Set security-related HTTP headers
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Apply restrictive CORS policy to allow only specific origins
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174", ...config.corsOrigins],
  }),
);

app.use(consoleRequestLogger()); // Log method, path and status of every request

app.use(methodChecker); // Checks if the incoming request method is supported
app.use(express.urlencoded({ extended: true, limit: "100kb" })); // Parse urlencoded data in request body
app.use(express.json({ limit: "100kb" })); // Parse json data in request body (multipart is handled by multer per route)

app.use("/api/v1", appRouter);
app.get(/^\/(api\/v1)?\/?$/, (_req, res) => {
  res.send({
    success: true,
    message: "Hello! Memphis Pro Academy onboarding backend is active!",
  });
});

// All route that are not handled from the top will be handled here
app.all("/{*splat}", routeNotFound); // Returns a 404 response for such routes
app.use(errorHandler); // Handles all error in the app
