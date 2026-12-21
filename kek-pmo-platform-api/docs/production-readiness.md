# Production Readiness Checklist — KEK PMO API

This checklist is a release gate, not evidence that any item has already been completed.

## Provider and environment
- [ ] API host and operating region approved.
- [ ] Managed PostgreSQL region, network and encryption approved.
- [ ] Private object storage selected for restricted evidence.
- [ ] OIDC issuer, audience, JWKS endpoint and MFA policy approved.
- [ ] Production DNS and TLS certificates configured.
- [ ] Development, staging and production separation verified.

## Database
- [ ] Phase V schema reviewed and versioned through migration tooling.
- [ ] Dedicated pmo_api account created with NO SUPERUSER and NO BYPASSRLS.
- [ ] 002_runtime_grants.sql reviewed and applied.
- [ ] RLS tests performed for tenant_memberships, projects and every tenant-scoped table.
- [ ] App owner and migration roles separated from runtime credentials.
- [ ] Audit events remain append-only to the runtime role.

## Application and identity
- [ ] Issuer, audience, signature and expiry validation tested with actual OIDC tokens.
- [ ] Membership and project assignment lifecycle tested.
- [ ] Gate approvals and finance workflows remain outside unapproved API surface.
- [ ] State transitions and optimistic concurrency tested against database records.
- [ ] Shared rate-limiting and trusted proxy configuration reviewed.

## Assurance and operations
- [ ] Threat model and privacy impact review approved.
- [ ] Dependency and container vulnerability scan passed.
- [ ] Independent penetration test findings closed or formally accepted.
- [ ] UAT signed by PMO and domain owners.
- [ ] Backup restore drill meets approved RPO/RTO.
- [ ] Incident response, monitoring, alerting and on-call ownership documented.
- [ ] Rollback and controlled go-live approval recorded.
