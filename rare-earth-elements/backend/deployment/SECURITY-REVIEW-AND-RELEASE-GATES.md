# REE Backend Security Review and Release Gates

**Status:** Engineering controls integrated; this document is not an independent penetration-test report.  
**Integrated backend baseline:** PR #18 merged to `main`; merge commit `85fc696aed8d3b5f8b17cafdc6f5a141e4905114`.  
**Release status:** Not production-approved.

## Implemented and CI-verified baseline

- Project membership table with active/revoked state.
- Project creator is assigned as owner; only active owners can grant/revoke members.
- Project list, evidence, risks and audit endpoints are project-scoped.
- OIDC/JWT validation includes RS256 signature, issuer, audience, expiry and required-claim checks; role claims are validated defensively.
- PostgreSQL-backed route tests cover project creation, owner assignment, member grant/revoke, concurrent idempotent membership grants, project visibility, evidence submission, cross-project denial, role-based risk-write denial, audit visibility and denial after membership revocation.
- CI applies Alembic migrations using a restricted migration identity, runs tests using the restricted runtime identity, and verifies runtime DDL denial.
- Separate administrator, migration and runtime PostgreSQL identities with least-privilege default grants in local Compose and CI.
- GitHub Actions PostgreSQL 16 service with migration upgrade and automated schema checks.
- Structured authentication/authorization denial logs with request correlation IDs; bearer tokens, query strings and request bodies are excluded from log payloads.
- Versioned Alembic migrations and audit-trigger verification.

## Repository automation being added in the readiness branch

- CodeQL workflow for Python static analysis.
- Dependency Review workflow, configured to fail on high-severity dependency changes.
- Dependabot weekly update configuration for Python packages, Docker dependencies and GitHub Actions.
- Production readiness register and GitHub-first operating documentation.

These controls are pending review, merge and successful workflow execution. Configuration files alone do not prove that a scan has run or that repository-level security settings are enabled.

## Mandatory remaining release gates

| Priority | Item | Required action |
|---|---|---|
| High | OIDC role mapping | Approve production identity provider, claim shape, role lifecycle, privileged access, SSO and MFA |
| High | Database privilege separation | Verify production grants, ownership, migration/runtime separation and managed-database behavior |
| High | Gateway protection | Enforce WAF, rate limits, request-size limits and abuse monitoring at the approved gateway |
| High | Central security logging | Export structured denial logs to a protected sink with redaction, retention and alerting |
| Medium | Supply chain | Pin dependencies and base image digests; review CodeQL and dependency findings; pin third-party Actions to verified commit SHAs |
| Medium | Audit integrity | Export audit events to separately controlled storage and restrict database-owner access |
| High | Repository settings | Administrator must verify secret scanning, push protection, Dependabot alerts, branch protection and required checks in GitHub Settings |
| High | Independent assurance | Complete threat model, independent penetration test, remediation and UAT sign-off |
| High | Recovery | Configure backups and complete a witnessed restore test |
| High | Data governance | Approve residency, classification, privacy, retention and access policy |
| High | Operational readiness | Complete monitoring, incident response, runbooks and formal business/security sign-off |

## Operating boundary

GitHub is the source/documentation platform; GitHub Pages serves static content. Docker Compose is local development only. GitHub Actions PostgreSQL is an ephemeral CI test database, not a production database. No shared API runtime, cloud account, production database, DNS endpoint, identity provider, WAF/API gateway or production secret store is provisioned in this implementation. Do not put confidential geological, assay, financial, legal, commercial or community records into the development scaffold or browser-local Data Room.

A green CI run validates only the checks executed. Merge to `main` does not deploy or activate the API. Production requires approved infrastructure, security and data-governance approval, restore testing, UAT and authorized business sign-off.
