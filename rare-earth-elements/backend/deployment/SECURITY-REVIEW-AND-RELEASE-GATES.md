# REE Backend Security Review and Release Gates

**Review status:** Preliminary code review  
**Reviewed change:** PR #6 — `ree-security-hardening-v2`  
**Current CI evidence:** GitHub Actions run 47743871814 completed successfully; compileall and pytest steps passed.  
**Release decision:** Do not merge to production or deploy based on this review alone.

## 1. Current verified implementation
- FastAPI service scaffold and PostgreSQL schema.
- JWT verification configured for RS256, issuer, audience, expiry, issued-at and subject claims.
- Deny-by-default role/permission checks at endpoint level.
- Strict Pydantic request schemas and allowlisted evidence categories.
- Project, evidence, risk, and audit-event endpoints.
- Audit-event UPDATE/DELETE trigger.
- Local Docker Compose configuration.
- GitHub Actions compile and schema-test workflow.
- Vendor-neutral private-cloud architecture baseline.

## 2. Security findings and required remediation

| Priority | Finding | Required remediation | Release gate |
|---|---|---|---|
| Critical | Authorization is role-based but not yet consistently scoped to project membership. A user with a read/write role could query another project's UUID if known. | Add explicit project membership/assignment model; enforce membership on every project-scoped read/write endpoint; test cross-project denial. | Must fix before any real project data or production use |
| High | Role claim mapping is illustrative and not yet tied to an approved corporate identity policy. | Approve identity provider, claim shape, role lifecycle, privileged role governance and MFA. | Must fix before real user access |
| High | Database runtime role and schema/migration ownership are not yet separated in the deployment process. | Introduce migration role, restricted runtime role, grants and controlled migration job. | Must fix before production |
| High | API rate limiting and request abuse controls are not implemented in the application scaffold. | Enforce limits at an API gateway/reverse proxy and add tests/monitoring. | Must fix before public exposure |
| High | Failed authorization and authentication events are not yet persisted to a protected security log. | Add structured security event logging with sensitive-value redaction and retention controls. | Must fix before production |
| Medium | CI currently runs compileall and a small schema-focused pytest suite only. | Add route authorization tests, database integration tests, dependency scanning, static analysis and container scanning. | Required before release candidate |
| Medium | SQL schema is an initial bootstrap script, not a versioned migration framework. | Adopt versioned migrations with rollback/forward-only policy and release controls. | Required before production |
| Medium | Audit append-only trigger protects against ordinary UPDATE/DELETE, but a database owner/superuser can bypass or alter controls. | Export audit records to separately controlled storage and restrict database administration. | Required before production |
| Medium | Docker base image and Python dependencies are not pinned to immutable digests/exact versions. | Adopt controlled dependency lock and image digest pinning after compatibility validation. | Required before production |

## 3. Mandatory project-scope authorization design
The next code iteration must implement:
1. A `project_members` table keyed by project and identity subject, with grantor and timestamp.
2. A documented membership lifecycle: grant, review, revoke, and audit.
3. A single reusable authorization dependency/service for project-scoped routes.
4. Project list filtering to projects the authenticated subject may access.
5. Membership checks for evidence and risk reads and writes, including unknown project IDs.
6. Tests proving that an authorized member can access their project and a non-member receives a denial for another project's data.
7. No implicit global access based only on a role name unless a separately approved break-glass policy exists.

## 4. Test plan for next iteration
- Authentication: missing, malformed, expired, wrong issuer, wrong audience, wrong algorithm, unknown signing key.
- Authorization: unknown role, no permission, correct permission, project member, non-member, revoked member.
- Data isolation: evidence/risk read and write across two separate projects.
- Database: constraints, transaction rollback, audit event creation, migration upgrade.
- Operational: readiness failure, connection exhaustion, request limits, safe error responses.
- Supply chain: dependency audit, static analysis, container image scan.

## 5. Current operating boundary
- GitHub is the current code and documentation platform.
- GitHub Pages remains the public static website platform.
- No cloud provider, production database, or paid runtime has been selected or provisioned.
- Local Docker Compose is a developer test environment only; it is not a shared production service.
- Do not enter confidential geological, assay, commercial, financial, legal, or community data into the current browser-local Data Room or this development scaffold.
- No production credentials, secrets, or private keys should be committed to the repository.

## 6. Release recommendation
Keep PR #6 open while the Critical project-scope authorization finding and the High-priority identity/database controls are addressed. A green CI run is evidence that the current automated checks passed; it is not evidence that all security requirements have been met.

**Approval rule:** Merge and production activation require a separate code review, security validation, UAT, and documented business authorization.
