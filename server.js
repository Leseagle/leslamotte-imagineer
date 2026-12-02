process.env.NODE_ENV = process.env.NODE_ENV || "production";
import("./dist/index.js").catch((err) => {
  console.error("[Startup] Failed to start server:", err);
  process.exit(1);
});
