# REE Backend Foundation — v0.4
**Status:** Development scaffold with project-scoped authorization and versioned database migrations; not deployed or production-approved.

## Included
- FastAPI REST API and PostgreSQL schema
- OIDC/JWT verification through cached JWKS signing keys (RS256, issuer, audience, exp/iat/sub checks)
- Deny-by-default role/permission mapping
- Project membership authorization for project lists, evidence, risks and audit records
- Project creator is assigned as owner; owners can grant/revoke project membership
- Strict typed request validation and allowlisted evidence categories
- Append-only, project-scoped audit event records
- Versioned Alembic database migrations
- Structured security-event logs for authentication/authorization denials
- Authentication tests for RS256 signature, issuer, audience, expiry, missing credentials and allowlisted roles, including malformed OIDC role-claim filtering
- Separate PostgreSQL administrator, migration and runtime identities with least-privilege grants
- Local Docker Compose bootstrap and migration jobs; GitHub Actions PostgreSQL CI

## Local development
1. Copy `.env.example` to `.env`.
2. Set three unique local secrets in `.env`: `POSTGRES_ADMIN_PASSWORD`, `REE_MIGRATOR_PASSWORD` and `REE_APP_PASSWORD`; use approved OIDC issuer, audience and JWKS URL when an identity provider is configured.
3. Run `docker compose up --build`. The one-shot bootstrap creates separate roles, the migration job upgrades the schema, and only then does the API start.
4. Run `pytest` from this directory.
5. API docs are available at `http://127.0.0.1:8000/docs` only outside production mode.

## Authorization model
Endpoint permissions and active project membership are both required. A role claim alone does not grant access to every project. Project creators become owners. Only an active owner can grant or revoke members.

## Database migration policy
Schema changes are versioned under `migrations/versions` and applied with `alembic upgrade head`. Use distinct database administrator, migration and runtime identities. The migration identity owns schema changes and receives DDL privileges; the runtime identity receives only schema usage and table DML/sequence privileges for objects created by the migration identity. The local bootstrap script provisions the `pgcrypto` extension with the administrator identity, then creates these roles and default grants. The migration identity therefore does not need database-level CREATE privileges. Review migration scripts before applying them to any shared environment. The administrator credential is used only by the bootstrap job and must not be supplied to the API.

## Security boundaries and remaining gates
- Rate limiting, request-size limits and WAF controls must be enforced at the selected API gateway/reverse proxy; no in-process per-worker limiter is presented as production-grade.
- Security denial logs are structured application logs. Production must export them to a protected centralized sink with retention, alerting and access controls.
- OIDC role mapping is illustrative and requires corporate approval.
- PostgreSQL-backed route integration tests cover project creation, owner assignment, member grant/revoke, concurrent idempotent grants, project visibility, evidence submission, cross-project denial, role denial, audit visibility and denial after membership revocation. CI provisions separate database roles, applies migrations as the migration identity, runs the API tests as the restricted runtime identity, and verifies that runtime DDL is denied.
- Configure approved hosting/data residency, TLS, enterprise SSO/MFA, secrets management, managed database encryption, backups/PITR, monitoring, incident response, retention, privacy controls, threat model, independent penetration testing, restore test, UAT and formal sign-off.

Default OIDC values intentionally use `.invalid`; authentication cannot succeed until valid identity-provider configuration is supplied. No secrets or confidential project data belong in this repository. This scaffold is not a substitute for an independent security assessment.


### Authorization response semantics
- `403 Forbidden` means the authenticated identity lacks the endpoint permission required by its role.
- `404 Not Found` is returned for a project-scoped resource when the caller has the required endpoint permission but is not an active project member; this avoids disclosing the existence of the project to otherwise authorized callers.
- Integration tests deliberately distinguish these cases so role denial is not mistaken for a project-membership bypass.


## CI validation policy
Changes to this backend or its workflow must pass the GitHub Actions PostgreSQL 16 job: source compilation, Alembic migration against a clean database, and the complete pytest suite. A prior successful run on an earlier commit does not validate later commits; release decisions must use the exact current pull-request head SHA.


## GitHub-first operating model
GitHub is the approved source-control, CI, and static-publication platform for this phase. No Vercel integration or external cloud provisioning is authorized. See [GitHub-first operating model](deployment/GITHUB-FIRST-OPERATING-MODE.md). GitHub Pages cannot run this FastAPI service or PostgreSQL; this backend remains a development foundation until separate runtime approval and production gates are complete.
