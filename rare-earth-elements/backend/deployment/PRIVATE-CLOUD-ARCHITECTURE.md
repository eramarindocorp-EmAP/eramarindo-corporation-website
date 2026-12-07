# REE Private Cloud Deployment Architecture
**Document status:** Architecture baseline — proposed, not yet approved for production  
**System:** Eramarindo Rare Earth Elements (REE) Command Center  
**Repository:** `eramarindocorp-EmAP/eramarindo-corporation-website`  
**Decision basis:** Private Cloud architecture approved in principle. Cloud provider and hosting region remain unselected.

## 1. Executive objective
Establish a private, controlled runtime for the REE API and PostgreSQL database, separated from the public static website. The design prioritizes least privilege, data confidentiality, auditability, recoverability, and a controlled path to Trinity Command Center integration.

This document is a vendor-neutral architecture baseline. It is not evidence that infrastructure has been procured, provisioned, accredited, or placed into operation.

## 2. Target logical architecture

```text
Authorized users
  | HTTPS + approved OIDC / MFA
  v
DNS + TLS + WAF / API Gateway
  | allowlisted routes, rate limits, request controls
  v
Private application subnet
  | REE FastAPI service (container, non-root)
  | private service-to-service access only
  v
Private data subnet
  | PostgreSQL (private endpoint; no public IP)
  | encrypted backups / point-in-time recovery
  v
Restricted backup and recovery boundary

Central security services:
- Secret manager / KMS
- Centralized logs, metrics, alerts and audit export
- Vulnerability and image scanning
- Controlled administrative access / bastion or zero-trust access
- Immutable or separately protected backup retention
```

## 3. Network and exposure controls
- Place API workloads and PostgreSQL in private network segments; do not assign PostgreSQL a public IP.
- Expose only the HTTPS gateway to the public internet, with TLS 1.2+ (TLS 1.3 preferred where supported).
- Permit database ingress only from the application security identity or private subnet on the required database port.
- Deny inbound administration from the public internet. Use a managed zero-trust access path, VPN, or tightly controlled bastion with MFA and session logging.
- Apply egress restrictions; allow only documented dependencies such as the approved OIDC issuer/JWKS endpoint, time synchronization, package registries during build, and approved monitoring endpoints.
- Separate development, test/UAT, and production accounts/projects or subscriptions and networks.
- Apply WAF protections, API rate limits, request-size limits, and abuse monitoring at the gateway.

## 4. Identity, authentication and authorization
- Use a corporate-approved OIDC identity provider; enforce MFA for privileged and sensitive roles.
- Validate JWT signature, issuer, audience, expiry, issued-at, and required subject claims. Pin accepted algorithms; reject unsigned or unexpected algorithms.
- Map roles from an approved, controlled claim or group source. The role mapping currently in the code is illustrative and must be formally approved.
- Keep deny-by-default authorization. Enforce authorization at both role and project/data-scope level; possession of a broad role must not automatically grant access to every project.
- Use separate service identities for API, database migrations, monitoring, and backup jobs.
- Review access periodically and revoke access promptly on role change or separation.

## 5. Secrets, keys and encryption
- Do not commit credentials, private keys, production tokens, or database passwords to Git.
- Store secrets in the selected provider's managed secret store; inject them at runtime using workload identity where available.
- Rotate database credentials, signing keys, and integration secrets on a documented schedule and after suspected exposure.
- Encrypt network traffic in transit and storage volumes, database storage, snapshots, and backups at rest.
- Use a managed KMS/HSM-backed key hierarchy where available. Restrict key administration separately from application administration.
- Maintain a documented key recovery and rotation procedure. Do not store encryption keys beside the backups they protect.

## 6. PostgreSQL operations
- Use a supported PostgreSQL release with private connectivity, automated patching policy, and managed backups where available.
- Require TLS for database connections and least-privilege database roles. The runtime API role must not be a superuser or schema owner.
- Apply schema migrations through a controlled release job, not ad hoc production SQL.
- Define connection limits, statement timeouts, storage alerts, maintenance windows, and database monitoring.
- Test restore procedures and data consistency, not only backup-job completion.
- Keep production, UAT, and development data separated. Mask or synthesize sensitive data in non-production environments.

## 7. Backup, recovery and continuity
The following are initial planning targets only and require business-owner approval:
- Recovery Point Objective (RPO): 15 minutes for transaction data, subject to selected database capability and cost.
- Recovery Time Objective (RTO): 4 hours for core API/database service.
- Encrypted automated backups with point-in-time recovery where supported.
- A separate backup account or security boundary with restricted deletion rights.
- Suggested retention baseline: daily recovery points for 35 days and monthly recovery points for 12 months, subject to legal, operational, and cost review.
- Conduct a documented restore test at least quarterly and a disaster-recovery exercise at least annually.
- Record restore evidence, recovery duration, data-loss window, exceptions, and corrective actions.

## 8. Monitoring, audit and incident response
- Centralize gateway, application, database, identity, administrative, deployment, and backup logs.
- Synchronize system clocks and include correlation/request IDs in API logs.
- Avoid logging passwords, access tokens, private keys, or unnecessary personal data.
- Alert on repeated authentication failures, privilege changes, unusual data exports, elevated error rates, database saturation, backup failures, and suspicious administrative activity.
- Preserve audit records in a separately controlled destination with retention and access controls.
- Establish incident severity levels, escalation contacts, evidence preservation, containment, recovery, and post-incident review procedures.

## 9. Application release and supply-chain controls
- Build immutable container images from reviewed source; pin dependencies and base images.
- Run automated tests, dependency scanning, static analysis, and container image scanning before release.
- Require protected branches and review approval for production-bound changes.
- Separate CI credentials from runtime credentials. Prefer short-lived workload identity over long-lived repository secrets.
- Deploy through a controlled pipeline with health checks, rollback capability, and release records.
- Disable interactive API documentation in production unless explicitly approved and protected.

## 10. Data governance and project safeguards
- Classify REE records (public, internal, confidential, restricted) and define handling rules for geological, assay, commercial, financial, legal, and community data.
- Require provenance metadata for market, geological, laboratory, permitting, ESG, and community evidence.
- Preserve the distinction between user-entered status and independently verified evidence.
- Define lawful purpose, retention, access, sharing, and deletion rules before importing sensitive records.
- Apply project-level access boundaries and record data exports and material changes in the audit trail.
- Do not treat the current browser-local Data Room as a secure or centrally backed-up repository.

## 11. Proposed environment separation
| Environment | Purpose | Data | Access |
|---|---|---|---|
| Development | Engineering and integration | Synthetic/test data | Engineering team |
| UAT / Staging | Business acceptance and security testing | Masked or approved test data | Named testers and approvers |
| Production | Authorized REE operations | Approved operational records | Explicitly authorized roles |

## 12. Provider selection gates
Before provisioning, Eramarindo must select and approve:
1. Cloud provider and commercial account owner.
2. Hosting region and data-residency requirements.
3. Private networking, gateway/WAF, managed PostgreSQL, secret manager/KMS, logging, and backup capabilities.
4. OIDC identity provider, tenant/issuer, audience, MFA policy, and role-claim mapping.
5. Budget ceiling, billing controls, support tier, and procurement authorization.
6. Named service owner, security owner, database owner, and incident escalation contacts.

No provider is selected by this document. No account, server, database, DNS, or paid resource is created by this change.

## 13. Production readiness checklist
- [ ] Provider, region, account ownership, and budget approved
- [ ] Data classification, residency, retention, and privacy requirements approved
- [ ] OIDC issuer, audience, JWKS, MFA, and role mapping configured and tested
- [ ] Project-level authorization and tenant/data-scope tests passed
- [ ] Private network, gateway/WAF, TLS, egress, and admin access controls verified
- [ ] Managed secrets and key management configured; no secrets in repository
- [ ] PostgreSQL least privilege, TLS, migrations, backup, and restore tested
- [ ] CI security scans, dependency pinning, image scanning, and release controls active
- [ ] Central logging, alerting, audit retention, and incident runbooks approved
- [ ] Penetration test and remediation completed
- [ ] UAT, disaster-recovery exercise, and business sign-off completed
- [ ] Production change approval recorded

## 14. Current implementation boundary
The repository currently contains a FastAPI/PostgreSQL starter, OIDC/JWT validation scaffold, role checks, schema validation, audit-event schema, local Docker Compose, and a CI workflow in the associated pull request. These components are not yet a production deployment.

Important remaining engineering work includes project-level authorization tests, formal role mapping, database migration automation, failed-action/security event logging, rate limiting, operational health checks, and a security review. The frontend Data Room is not yet connected to this API.

---
**Governance statement:** “One Gate — One Standard — One Command.” Production activation requires documented technical validation, security approval, business-owner acceptance, and authorized procurement.
