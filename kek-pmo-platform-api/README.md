# KEK PMO API — Phase VI implementation scaffold

**Status: development scaffold; not deployed and not connected to a production database or identity tenant.**

This service is the private API counterpart to the static PMO pages. It is not served by GitHub Pages. The code may be built and tested locally or in CI; production requires an approved API runtime, managed PostgreSQL, OIDC tenant, private object storage, secret manager and operational owner.

## Stack

- Node.js 22+
- Fastify 5
- PostgreSQL via node-postgres
- OIDC access-token verification with the jose JWKS implementation
- Explicit CORS allowlist, security headers and request rate limiting
- Tenant-scoped PostgreSQL Row-Level Security (RLS)
- Project authorization and append-only audit insertion

## Included API surface

- GET /health/live
- GET /health/ready
- GET /v1/projects/{projectId}/dashboard
- GET /v1/projects/{projectId}/work-packages
- PATCH /v1/projects/{projectId}/work-packages/{workPackageId}
- GET /v1/projects/{projectId}/risk-items
- POST /v1/projects/{projectId}/risk-items

Every protected project route requires:
- Authorization: Bearer <OIDC access token>
- X-Tenant-ID: <authorized tenant UUID>

The tenant header is treated as untrusted input. The API sets it only as a tentative transaction-local RLS scope, then verifies the signed OIDC issuer+subject against an active membership and project in that tenant before any project operation.

## Local configuration

1. Install Node.js 22 or later and PostgreSQL.
2. Create a dedicated database role named pmo_api with LOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION and NOBYPASSRLS. Do not use a database owner or superuser for the API runtime.
3. Apply the Phase V initial schema from ../kek-pmo-platform-architecture/database/001_initial_schema.sql using a controlled migration account.
4. Apply database/002_runtime_grants.sql using the schema owner or a DBA.
5. Copy .env.example to .env and replace all example values locally. Never commit .env.
6. Set DATABASE_SSL=false only for local development. Production config requires DATABASE_SSL=true with certificate verification.
7. Set OIDC_ISSUER, OIDC_AUDIENCE and OIDC_JWKS_URL to the approved identity provider.
8. Set ALLOWED_ORIGINS to exact HTTPS origins. Wildcard CORS is rejected.
9. Run npm install, npm test, npm run build, then npm run dev.

The identity provider must issue access tokens for the configured API audience. User identities must be provisioned in pmo.app_users and active tenant/project membership must exist in pmo.tenant_memberships. This scaffold does not implement public sign-up or user self-provisioning.

## Database transaction and RLS

The API starts a transaction, sets app.tenant_id with transaction-local set_config, validates the external identity against active project membership, executes the authorized query, writes audit events within the same transaction, and commits. Tenant-scoped tables use RLS. The runtime database role must not have BYPASSRLS or superuser privileges.

The Phase V schema remains a draft. It must be reviewed and migrated through a controlled change procedure before use. Do not apply it directly to an existing production database.

## Security limitations and production gates

- No OIDC provider has been configured or connected.
- No database, API runtime, object storage, secrets manager, DNS or production tenant has been provisioned.
- No document upload/download routes are enabled; restricted evidence must not be stored in public website pages or this source repository.
- No financial commitments, bids, invoices, bank instructions or payment endpoints are implemented.
- Current rate limiting uses in-process memory. Multi-instance production deployments require a shared rate-limit store or gateway-level policy.
- Role permissions are project-level in this initial scaffold; fine-grained work-package assignment and full segregation-of-duties checks must be added before operational use.
- A production threat model, dependency audit, penetration test, backup/restore drill, privacy/legal review and UAT are mandatory before go-live.

## Local tests

Included unit tests cover least-privilege role policy, work-package lifecycle transitions, If-Match version parsing and UUID validation. Integration tests must additionally verify live PostgreSQL RLS, JWT issuer/audience validation, tenant isolation, audit immutability and role grants against a non-superuser runtime account.

## References

- Fastify: https://fastify.dev/
- jose JWT/JWKS documentation: https://github.com/panva/jose
- node-postgres: https://node-postgres.com/
- PostgreSQL Row Security Policies: https://www.postgresql.org/docs/current/ddl-rowsecurity.html


## Phase VII — workspace integration and staging

Phase VII adds:
- a provider-neutral `PmoApiClient` that receives an access-token callback from the selected OIDC SDK;
- URL-origin validation, HTTPS enforcement in production, tenant header, no cookies, no redirects and no-store requests;
- Docker Compose for a local PostgreSQL 17 + API environment;
- a local staging runbook in `docs/staging-deployment.md`;
- an ephemeral CI PostgreSQL service that applies the Phase V schema and runtime grants and verifies RLS, tenant isolation, restricted financial access and audit immutability.

Run `npm test` for TypeScript build and API policy/client unit tests. Run `npm run test:db` only after provisioning the synthetic CI fixture database described in the CI workflow. These tests do not use real project data.

See `client/README.md` and `docs/staging-deployment.md`. No OIDC provider, hosted staging environment or production database has been configured. No secrets are committed. Do not migrate operational data until provider approval, identity setup and formal migration authorization are complete.
