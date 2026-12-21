import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import type { FastifyReply, FastifyRequest } from "fastify";
import { config } from "./config.js";

export interface AuthIdentity {
  issuer: string;
  subject: string;
  claims: JWTPayload;
}

declare module "fastify" {
  interface FastifyRequest {
    identity?: AuthIdentity;
  }
}

const jwks = createRemoteJWKSet(new URL(config.oidcJwksUrl), {
  timeoutDuration: 5000,
  cooldownDuration: 30000,
  cacheMaxAge: 300000
});

export async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    await reply.code(401).send({ code: "UNAUTHORIZED", message: "Bearer access token required", requestId: request.id });
    return;
  }
  const token = header.slice(7).trim();
  if (!token || token.length > 16384) {
    await reply.code(401).send({ code: "UNAUTHORIZED", message: "Invalid access token", requestId: request.id });
    return;
  }
  try {
    const verified = await jwtVerify(token, jwks, {
      issuer: config.oidcIssuer,
      audience: config.oidcAudience,
      algorithms: ["RS256", "ES256"]
    });
    if (!verified.payload.sub) throw new Error("Missing subject");
    request.identity = {
      issuer: String(verified.payload.iss),
      subject: verified.payload.sub,
      claims: verified.payload
    };
  } catch {
    await reply.code(401).send({ code: "UNAUTHORIZED", message: "Token validation failed", requestId: request.id });
  }
}
