import test from "node:test";
import assert from "node:assert/strict";
import { buildApiUrl, PmoApiClient, PmoApiError } from "./api-client.js";

const tenantId = "11111111-1111-4111-8111-111111111111";

test("API URL builder rejects insecure origins and path traversal", () => {
  assert.throws(() => buildApiUrl("http://api.example.test", "/v1/projects", true), /HTTPS/);
  assert.throws(() => buildApiUrl("https://api.example.test", "/v1/../admin", true), /v1 namespace/);
  assert.throws(() => buildApiUrl("https://api.example.test", "//evil.example/path", true), /v1 namespace/);
  assert.throws(() => buildApiUrl("https://api.example.test", "/v1/%2e%2e/admin", true), /leave the \/v1 namespace/);
  assert.equal(buildApiUrl("https://api.example.test", "/v1/projects", true).href, "https://api.example.test/v1/projects");
});

test("API client sends token in memory and tenant scope without cookies", async () => {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  const client = new PmoApiClient({
    baseUrl: "https://api.example.test/",
    tenantId,
    getAccessToken: async () => "ephemeral-access-token",
    fetchImpl: async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
  });
  const result = await client.request<{ ok: boolean }>("/v1/projects");
  assert.deepEqual(result, { ok: true });
  assert.equal(capturedUrl, "https://api.example.test/v1/projects");
  const headers = new Headers(capturedInit?.headers);
  assert.equal(headers.get("Authorization"), "Bearer ephemeral-access-token");
  assert.equal(headers.get("X-Tenant-ID"), tenantId);
  assert.equal(capturedInit?.credentials, "omit");
  assert.equal(capturedInit?.cache, "no-store");
});

test("API client maps sanitized API errors", async () => {
  const client = new PmoApiClient({
    baseUrl: "https://api.example.test",
    tenantId,
    getAccessToken: async () => "token",
    fetchImpl: async () => new Response(JSON.stringify({
      code: "FORBIDDEN", message: "Insufficient project permission", requestId: "req-123"
    }), { status: 403, headers: { "Content-Type": "application/json" } })
  });
  await assert.rejects(
    client.request("/v1/projects/denied"),
    (error: unknown) => error instanceof PmoApiError && error.status === 403 && error.code === "FORBIDDEN" && error.requestId === "req-123"
  );
});
