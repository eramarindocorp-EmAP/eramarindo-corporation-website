export interface PmoApiClientOptions {
  baseUrl: string;
  tenantId: string;
  getAccessToken: () => Promise<string>;
  fetchImpl?: typeof fetch;
  production?: boolean;
}

export class PmoApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly requestId?: string
  ) {
    super(message);
    this.name = "PmoApiError";
  }
}

export function buildApiUrl(baseUrl: string, path: string, production = true): URL {
  let base: URL;
  try { base = new URL(baseUrl); } catch { throw new Error("API base URL must be an absolute URL"); }
  if (base.username || base.password) throw new Error("Credentials are forbidden in API base URLs");
  if (base.search || base.hash) throw new Error("API base URL cannot contain query or fragment");
  if (production && base.protocol !== "https:") throw new Error("Production API base URL must use HTTPS");
  if (!production && !["https:", "http:"].includes(base.protocol)) throw new Error("Unsupported API URL scheme");

  if (!path.startsWith("/v1/") || path.startsWith("//") || path.includes("\\") || path.split("/").some(part => part === "..")) {
    throw new Error("Authenticated API paths must remain inside the /v1 namespace");
  }
  const result = new URL(path, base);
  if (result.origin !== base.origin || !result.pathname.startsWith("/v1/")) {
    throw new Error("API path cannot change origin or leave the /v1 namespace");
  }
  return result;
}

export class PmoApiClient {
  private readonly baseUrl: string;
  private readonly tenantId: string;
  private readonly getAccessToken: () => Promise<string>;
  private readonly fetchImpl: typeof fetch;
  private readonly production: boolean;

  constructor(options: PmoApiClientOptions) {
    this.production = options.production ?? true;
    const base = new URL(options.baseUrl);
    if (base.username || base.password || base.search || base.hash) {
      throw new Error("API base URL must not include credentials, query or fragment");
    }
    if (this.production && base.protocol !== "https:") throw new Error("Production API base URL must use HTTPS");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(options.tenantId)) {
      throw new Error("A valid tenant UUID is required");
    }
    this.baseUrl = base.toString();
    this.tenantId = options.tenantId;
    this.getAccessToken = options.getAccessToken;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const url = buildApiUrl(this.baseUrl, path, this.production);
    const token = (await this.getAccessToken()).trim();
    if (!token || token.length > 16384) throw new Error("Identity provider returned an invalid access token");

    const headers = new Headers(init.headers);
    headers.set("Authorization", "Bearer " + token);
    headers.set("X-Tenant-ID", this.tenantId);
    headers.set("Accept", "application/json");
    if (init.body !== undefined && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

    const response = await this.fetchImpl(url, {
      ...init,
      headers,
      credentials: "omit",
      cache: "no-store",
      redirect: "error"
    });

    if (response.status === 204) return undefined as T;
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const body = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
      throw new PmoApiError(
        response.status,
        typeof body.code === "string" ? body.code : "API_ERROR",
        typeof body.message === "string" ? body.message : "PMO API request failed",
        typeof body.requestId === "string" ? body.requestId : response.headers.get("X-Request-ID") ?? undefined
      );
    }
    return payload as T;
  }
}
