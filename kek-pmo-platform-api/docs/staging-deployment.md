# Local Staging Package — KEK PMO API

**Status:** local development/staging scaffold only. No cloud staging service, OIDC tenant or production database is activated by this package.

## Architecture

- Static public information remains on GitHub Pages.
- API runs as a separate Node.js/Fastify service in a container.
- PostgreSQL 17 is local to the developer environment and persists in a named Docker volume.
- API runtime uses the dedicated `pmo_api` database role (not the database owner).
- The OIDC issuer, audience and JWKS URL are placeholders until the approved identity provider is configured.

## Prerequisites

- Docker Engine and Docker Compose v2.
- Node.js 22+ only if running tests outside the container.
- A secure terminal for generating local-only passwords.

## Start local infrastructure

From the repository root:

1. Copy `kek-pmo-platform-api/.env.compose.example` to `kek-pmo-platform-api/.env`.
2. Generate unique random values for `POSTGRES_ADMIN_PASSWORD` and `PMO_API_DB_PASSWORD`. Use URL-safe hex strings to avoid URL-encoding issues in `DATABASE_URL`.
3. Keep `NODE_ENV=development` and `DATABASE_SSL=false` only for this loopback-bound local environment.
4. Keep the example OIDC issuer values until a real OIDC tenant is approved. API health endpoints can run, but protected endpoints will not accept a real token until issuer, audience, JWKS and user provisioning are configured.
5. Run:

```bash
docker compose --env-file kek-pmo-platform-api/.env -f kek-pmo-platform-api/compose.yaml up --build -d
```

6. Check:

```bash
curl http://127.0.0.1:8080/health/live
curl http://127.0.0.1:8080/health/ready
```

7. Stop without deleting the local database volume:

```bash
docker compose --env-file kek-pmo-platform-api/.env -f kek-pmo-platform-api/compose.yaml down
```

The PostgreSQL initialization scripts run only on an empty data volume. If initialization fails, inspect the container logs and correct the local environment before retrying. A destructive `down -v` removes the local database and must not be used where data needs preservation.

## Initialization sequence

Docker initializes the empty local database in filename order:
1. `000_create_runtime_role.sh` creates a dedicated, non-superuser and non-BYPASSRLS runtime role.
2. Phase V `001_initial_schema.sql` creates the PMO schema, tables, constraints, RLS and audit immutability trigger.
3. `002_runtime_grants.sql` grants only the required API runtime privileges. Restricted financial commitments are not granted to the API role.

The local setup does not seed live project records. It does not create OIDC identities, tenant membership or project assignments.

## API client integration

`src/api-client.ts` is a provider-neutral browser client adapter. The OIDC SDK must provide the access-token callback. Tokens are requested when a call is made and held in memory by the integrating app; this adapter does not persist tokens to localStorage, sessionStorage or cookies.

Set the base API URL only in the authenticated workspace's public runtime configuration. No client secret belongs in the browser. Configure explicit CORS origins on the API to match the exact secure workspace origin.

## CI database assurance

The API CI workflow runs a disposable PostgreSQL service and:
- creates a synthetic pmo_api role with NO SUPERUSER and NO BYPASSRLS;
- applies the Phase V schema and runtime grants;
- inserts synthetic-only tenant A and tenant B fixtures;
- tests tenant row isolation, cross-tenant project access, constrained column updates, audit append-only behavior and financial-domain privilege separation.

The CI database is ephemeral and is not a project database. No actual users, land data, contracts or financial records are included.

## Before hosted staging

- [ ] Approve backend hosting provider and data region.
- [ ] Approve OIDC provider, issuer, audience, JWKS and MFA policy.
- [ ] Approve secure workspace origin and API DNS.
- [ ] Configure TLS, secret manager, network boundary and monitoring.
- [ ] Provision distinct development, staging and production databases.
- [ ] Review RLS policies and grants with a DBA.
- [ ] Add the user provisioning and membership approval process.
- [ ] Perform security testing, privacy/legal review and backup/restore drill.
- [ ] Obtain written staging acceptance before migration of any operational records.

## Limitations

This is not a production go-live. In-process rate limiting is single-instance only. Document storage, quarantine/scan, audit export UI, decision-gate endpoints, finance workflows, notifications and external integration are not enabled. Do not use it for confidential operations until the release gates are passed.
