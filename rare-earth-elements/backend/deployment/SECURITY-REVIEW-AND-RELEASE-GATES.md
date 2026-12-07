# REE Backend Security Review and Release Gates

**Status:** Iterative engineering review — not an independent penetration test.  
**Current branch:** `ree-security-hardening-v3`  
**Release status:** Not production-approved.

## Implemented in this iteration
- Project membership table with active/revoked state.
- Project creator is assigned as owner.
- Project list is filtered to active membership.
- Evidence and risk endpoints require active project membership.
- Only active project owner can grant or revoke members.
- Audit events are associated with a project and filtered to active membership.
- Unit tests cover active member, non-member denial, and owner-only membership management.

## Remaining release gates
| Priority | Item | Required action |
|---|---|---|
| High | OIDC role mapping | Approve identity provider, claim shape, role lifecycle, privileged access and MFA |
| High | Database privilege separation | Separate migration/schema owner from runtime database role; add grants |
| High | Rate limiting | Add gateway/reverse-proxy controls before any public exposure |
| High | Security event logging | Persist authentication and authorization failures to protected log sink with redaction |
| Medium | Integration testing | Add PostgreSQL-backed route tests for cross-project reads/writes, membership grant/revoke and audit behavior |
| Medium | Migration management | Adopt versioned migration framework and controlled release procedure |
| Medium | Supply chain | Pin dependencies/images and add dependency, static and container scanning |
| Medium | Audit integrity | Export audit events to separately controlled storage; restrict database-owner access |

## Operational boundary
GitHub is the current source/documentation platform; GitHub Pages serves static content. Docker Compose is local development only. No shared API runtime or production database exists in this implementation. Do not put confidential geological, assay, financial, legal, commercial or community records into the development scaffold or browser-local Data Room.

A successful CI run validates only the automated checks executed. Production requires security review, UAT, data governance approval, restore testing and authorized business sign-off.
