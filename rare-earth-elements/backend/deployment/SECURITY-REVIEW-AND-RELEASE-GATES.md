# REE Backend Security Review and Release Gates

**Status:** Iterative engineering review — not an independent penetration test.  
**Current workstream:** PR #7 — project-scoped authorization, Alembic migrations, PostgreSQL CI and structured denial logs.  
**Release status:** Not production-approved.

## Implemented in this iteration
- Project membership table with active/revoked state.
- Project creator is assigned as owner; only active owners can grant/revoke members.
- Project list, evidence, risks and audit endpoints are project-scoped.
- Unit tests cover RS256 JWT signature verification, issuer/audience/expiry enforcement, missing credentials, allowlisted roles, member allow, non-member denial, and owner-only membership administration.
- PostgreSQL-backed API route test covers project creation, owner assignment, member grant/revoke, member project visibility, evidence submission, cross-project read/write denial, and denial after revocation.
- Versioned Alembic migration baseline and a one-shot local migration service.
- GitHub Actions PostgreSQL 16 service with migration upgrade and automated schema checks.
- Structured 401/403 denial logs with request correlation IDs; bearer tokens, query strings and request bodies are excluded from the log payload.
- PostgreSQL migration test verifies required tables and the append-only audit trigger.
- Security logging unit test verifies credential redaction.

## Mandatory remaining release gates
| Priority | Item | Required action |
|---|---|---|
| High | OIDC role mapping | Approve identity provider, claim shape, role lifecycle, privileged access and MFA |
| High | Database privilege separation | Create distinct migration and runtime roles; prove runtime role has no DDL/owner privileges |
| High | Gateway protection | Enforce WAF, rate limits, request-size limits and abuse monitoring at the approved gateway |
| High | Central security logging | Export structured denial logs to a protected sink with redaction, retention and alerting |
| Medium | Route integration coverage | Current CI includes PostgreSQL-backed membership and evidence route tests; expand coverage to risk routes, audit-event visibility and rollback/transaction failure cases |
| Medium | Supply chain | Pin dependencies and base image digests; add dependency, static and container scanning |
| Medium | Audit integrity | Export audit events to separately controlled storage; restrict database-owner access |
| High | Independent assurance | Threat model, independent penetration test, remediation and UAT sign-off |

## Operating boundary
GitHub is the source/documentation platform; GitHub Pages serves static content. Docker Compose is local development only. GitHub Actions PostgreSQL is an ephemeral CI test database, not a production database. No shared API runtime, cloud account or production database exists in this implementation. Do not put confidential geological, assay, financial, legal, commercial or community records into the development scaffold or browser-local Data Room.

A green CI run validates only the checks executed. Production requires security approval, data governance approval, restore testing, UAT and authorized business sign-off.
