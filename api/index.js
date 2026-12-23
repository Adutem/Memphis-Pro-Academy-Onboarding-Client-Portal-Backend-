// Vercel serverless entry: exports the Express app built into dist/ (see vercel.json).
//
// If the app crashes while loading, answer every request with the startup error instead of Vercel's generic
// "FUNCTION_INVOCATION_FAILED" page, so the cause is visible in the browser and in the runtime logs.
let app;
try {
  app = require("../dist/app").app;
} catch (error) {
  console.error("[startup] failed to load the app:", error);
  app = (_req, res) => {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        success: false,
        message: "The server failed to start",
        startupError: String(error && error.message),
        stack: String((error && error.stack) || "").split("\n").slice(0, 8),
      }),
    );
  };
}

module.exports = app;
