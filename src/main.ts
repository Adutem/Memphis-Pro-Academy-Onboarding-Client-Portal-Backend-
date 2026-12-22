// Local / long-running server entry. On Vercel the app is served by api/index.js instead.
import http from "http";
import { app } from "./app"; // must stay first: it registers the "@/" alias used by the imports below
import { config } from "./config";
import { AppLogger } from "./utils";

// Create node server
const server = http.createServer(app);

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
