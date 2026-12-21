# PMO Workspace API Client Adapter

The TypeScript client in `src/api-client.ts` is provider-neutral. The selected OIDC SDK is injected through the `getAccessToken()` callback. The PMO client does not implement login, redirect handling, refresh-token storage or user provisioning.

## Integration shape

Create a `PmoApiClient` with:
- the approved API base URL;
- the active tenant UUID;
- a callback that asks the approved OIDC SDK for an API access token.

Call `client.request("/v1/projects/" + projectId + "/dashboard")` for a project dashboard. The OIDC SDK, workspace state and tenant selection must be implemented by the authenticated workspace after provider approval.

## Security contract

- Production base URL must use HTTPS.
- API requests are restricted to the configured API origin.
- The client obtains a short-lived token from the injected provider callback.
- The token is added to the Authorization header for one request and is not persisted by this adapter.
- Tenant scope is sent through `X-Tenant-ID`; the server does not trust it as authorization.
- `credentials: omit`, `redirect: error` and `cache: no-store` are used for requests.
- Errors expose safe HTTP status, code, message and request ID.
- The server still validates token signature, issuer, audience, expiry, tenant membership, project membership, role permissions and RLS.

## Required before use

Select and configure an OIDC provider/SDK; approve the secure workspace origin; set the API base URL as public runtime configuration; configure matching exact CORS origins; test logout/revocation; and complete privacy/security review. No client secret or database credential may be bundled in browser assets.
