# REE Backend Security Review and Release Gates

**Status:** Iterative engineering review — not an independent penetration test.  
**Current workstream:** PR #16 — project authorization hardening, PostgreSQL isolation/concurrency tests, defensive OIDC claim validation and database privilege separation.
**Release status:** Not production-approved.

## Implemented in this iteration
- Project membership table with active/revoked state.
- Project creator is assigned as owner; only active owners can grant/revoke members.
- Project list, evidence, risks and audit endpoints are project-scoped.
- Unit tests cover RS256 JWT signature verification, issuer/audience/expiry enforcement, missing credentials, allowlisted roles, malformed OIDC role-claim filtering, member allow, non-member denial, and owner-only membership administration.
- PostgreSQL-backed API route tests cover project creation, owner assignment, member grant/revoke, concurrent idempotent membership grants, member project visibility, evidence submission, denial across two distinct existing projects, unknown-project concealment, role-based risk-write denial, audit visibility and denial after membership revocation.
- CI installs `pgcrypto` with the administrator identity, applies Alembic migrations using the restricted migration identity, runs route tests using the restricted runtime identity, and asserts that the runtime identity has no elevated role attributes or database/schema/object DDL privileges.
- Versioned Alembic migration baseline; separate administrator, migration and runtime PostgreSQL identities with least-privilege default grants in local Compose and CI.
- GitHub Actions PostgreSQL 16 service with migration upgrade and automated schema checks.
- Structured 401/403 denial logs with request correlation IDs; bearer tokens, query strings and request bodies are excluded from the log payload.
- PostgreSQL migration test verifies required tables and the append-only audit trigger.
- Security logging unit test verifies credential redaction.

## Mandatory remaining release gates
| Priority | Item | Required action |
|---|---|---|
| High | OIDC role mapping | Approve identity provider, claim shape, role lifecycle, privileged access and MFA |
| High | Database privilege separation | Local bootstrap and CI now create separate administrator, migration and runtime identities and assert runtime DDL denial; production database grants, ownership and managed-service behavior still require deployment-specific verification |
| High | Gateway protection | Enforce WAF, rate limits, request-size limits and abuse monitoring at the approved gateway |
| High | Central security logging | Export structured denial logs to a protected sink with redaction, retention and alerting |
| Medium | Route integration coverage | Current CI includes PostgreSQL-backed project isolation, membership, evidence, risk-role denial, audit-visibility and concurrent idempotent grant tests under a restricted runtime database role; add rollback/transaction failure cases and broader concurrency coverage |
| Medium | Supply chain | Pin dependencies and base image digests; add dependency, static and container scanning |
| Medium | Audit integrity | Export audit events to separately controlled storage; restrict database-owner access |
| High | Independent assurance | Threat model, independent penetration test, remediation and UAT sign-off |

## Operating boundary
GitHub is the source/documentation platform; GitHub Pages serves static content. Docker Compose is local development only. GitHub Actions PostgreSQL is an ephemeral CI test database, not a production database. No shared API runtime, cloud account or production database exists in this implementation. Do not put confidential geological, assay, financial, legal, commercial or community records into the development scaffold or browser-local Data Room.

A green CI run validates only the checks executed. Production requires security approval, data governance approval, restore testing, UAT and authorized business sign-off.
