import { buildApp } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";

const app = buildApp();

async function shutdown(signal: string): Promise<void> {
  app.log.info({ signal }, "Shutting down PMO API");
  try {
    await app.close();
    await pool.end();
    process.exit(0);
  } catch (error) {
    app.log.error({ name: error instanceof Error ? error.name : "unknown" }, "Shutdown failed");
    process.exit(1);
  }
}

process.once("SIGTERM", () => { void shutdown("SIGTERM"); });
process.once("SIGINT", () => { void shutdown("SIGINT"); });

try {
  await app.listen({ host: config.host, port: config.port });
  app.log.info({ host: config.host, port: config.port, environment: config.nodeEnv }, "KEK PMO API listening");
} catch (error) {
  app.log.error({ name: error instanceof Error ? error.name : "unknown" }, "API startup failed");
  await pool.end();
  process.exit(1);
}
