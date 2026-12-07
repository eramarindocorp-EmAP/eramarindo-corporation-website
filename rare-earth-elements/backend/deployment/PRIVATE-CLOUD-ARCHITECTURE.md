# REE Private Cloud Deployment Architecture
**Document status:** Architecture baseline — proposed, not approved for production.  
**Current platform:** GitHub repository and GitHub Pages for source/documentation/static website. No backend hosting provider or production database has been selected.

## Objective
Prepare a vendor-neutral architecture for a future private runtime, without procuring or provisioning infrastructure now.

## Logical design
Authorized users -> HTTPS / approved OIDC + MFA -> API gateway/WAF -> private FastAPI application -> private PostgreSQL database -> restricted backup boundary.

Supporting controls: managed secrets/KMS, centralized logs and alerts, vulnerability scanning, controlled administrative access, and separately protected backups.

## Controls
- Keep PostgreSQL private with no public IP; expose only approved HTTPS gateway routes.
- Separate development, UAT and production environments.
- Apply least-privilege network rules and restricted egress.
- Use approved OIDC with MFA, strict issuer/audience/signature validation, and formally governed role claims.
- Enforce both endpoint permissions and project membership; role membership alone must not grant access to every project.
- Store secrets outside Git; use managed secret storage and key management when a provider is selected.
- Require TLS in transit and encryption at rest for databases, volumes, snapshots and backups.
- Separate database migration identity from restricted runtime identity.
- Centralize application, identity, database, administrative and backup logs.
- Define retention, restore testing, incident response, and data residency before production activation.

## Planning targets — not approved commitments
Initial planning assumptions for business review: RPO 15 minutes, RTO 4 hours, daily recovery points for 35 days and monthly recovery points for 12 months. Actual targets depend on business impact analysis, provider capability, cost and approval.

## Provider decision gates
Before provisioning, approve provider, region/data residency, account owner, budget, network architecture, managed database, secret/key management, logging/backup capabilities, OIDC configuration, service owners and incident contacts.

**No cloud provider, paid service, server, production database, DNS or runtime is created by this document.** GitHub remains the current development and publication platform.
