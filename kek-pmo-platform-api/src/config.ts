const required = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error("Missing required environment variable: " + name);
  return value;
};

const parseUrl = (name: string, value: string): string => {
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new Error(name + " must be a valid URL"); }
  if (parsed.protocol !== "https:") throw new Error(name + " must use HTTPS");
  return parsed.toString();
};

const nodeEnv = process.env.NODE_ENV ?? "development";
const databaseSsl = process.env.DATABASE_SSL === "true";
if (nodeEnv === "production" && !databaseSsl) {
  throw new Error("DATABASE_SSL=true is required in production");
}

const allowedOrigins = required("ALLOWED_ORIGINS")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
if (allowedOrigins.length === 0 || allowedOrigins.includes("*")) {
  throw new Error("ALLOWED_ORIGINS must contain exact origins; wildcard is forbidden");
}
for (const origin of allowedOrigins) {
  let parsed: URL;
  try { parsed = new URL(origin); } catch { throw new Error("Invalid CORS origin: " + origin); }
  if (parsed.origin !== origin || (nodeEnv === "production" && parsed.protocol !== "https:")) {
    throw new Error("CORS origins must be exact HTTPS origins in production");
  }
}

const port = Number(process.env.PORT ?? "8080");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port");
const rateLimitMax = Number(process.env.RATE_LIMIT_MAX ?? "120");
if (!Number.isInteger(rateLimitMax) || rateLimitMax < 1) throw new Error("RATE_LIMIT_MAX must be a positive integer");

export const config = Object.freeze({
  nodeEnv,
  host: process.env.HOST ?? "127.0.0.1",
  port,
  logLevel: process.env.LOG_LEVEL ?? "info",
  databaseUrl: required("DATABASE_URL"),
  databaseSsl,
  oidcIssuer: parseUrl("OIDC_ISSUER", required("OIDC_ISSUER")),
  oidcAudience: required("OIDC_AUDIENCE"),
  oidcJwksUrl: parseUrl("OIDC_JWKS_URL", required("OIDC_JWKS_URL")),
  allowedOrigins,
  rateLimitMax,
  rateLimitWindow: process.env.RATE_LIMIT_WINDOW ?? "1 minute"
});
