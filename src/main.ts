import "reflect-metadata";
import "module-alias/register";
import { addAliases } from "module-alias";
// main.ts sits at the root of both src/ (ts-node) and dist/ (build), so __dirname is the right base in each
addAliases({
  "@": __dirname,
});

import cors from "cors";
import express from "express";
import helmet from "helmet";
import http from "http";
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
import { AppLogger } from "./utils";

// Initialize an express app
const app = express();

// Create node server
const server = http.createServer(app);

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

const defaultPort = config.port;
const climax = 5; // Maximum number of attempts to find an available port
let attempts = 0;

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    AppLogger.error(`Port ${defaultPort + attempts} is already in use. Trying a different port...`);
    if (attempts >= climax) {
      AppLogger.error(`Failed to start server after ${climax} attempts. Free the port or change PORT.`);
      process.exit(1);
    }
    startServer(defaultPort + ++attempts);
  } else {
    AppLogger.error("Server error:", error);
  }
});

const startServer = (port: number) => {
  server.listen(port, config.hostname || undefined, () => {
    AppLogger.info(`Server started: http://${config.hostname || "localhost"}:${port}/api/v1`);
  });
};

startServer(defaultPort);
