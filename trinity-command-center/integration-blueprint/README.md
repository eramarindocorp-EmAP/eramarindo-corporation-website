# Trinity Command Center — Integration Execution Runbook

**Document ID:** TCC-INT-RB-001  
**Version:** 1.0  
**Status:** Implementation preparation; not production authorization.

## 1. Objective
Move the Trinity integration design into a controlled pilot and, after formal approval, production operations.

## 2. Non-negotiable rules
- No application connection without written authorization from its system owner.
- Never publish passwords, API keys, private keys, database URLs or personal data in public source code or issue threads.
- Begin with read-only, non-production integration.
- Every dataset requires a named data owner, classification, lawful purpose, retention rule and source-of-truth declaration.
- Financial transactions, payments, employment decisions and other high-impact decisions require authorized human approval and separation of duties.
- Planned budgets, targets and projects must not be presented as actual realization without verified evidence.

## 3. Required owner appointments
| Role | Responsibility | Required evidence |
|---|---|---|
| Executive Sponsor | Scope, priority, funding gate and escalation | Signed project charter |
| Business Product Owner | Requirements and acceptance | Approved backlog and UAT sign-off |
| System Owner | Source access and API authorization | Written access approval |
| Data Owner | Definitions, quality and classification | Data register and mapping sign-off |
| Security Lead | Threat model, IAM, secrets and testing | Security review |
| Integration Lead | API, adapters, events and monitoring | Interface and test evidence |
| DBA / Platform Lead | Database, backup, recovery and performance | Migration and DR evidence |
| Risk / Internal Audit | Independent control review | Control assessment |

## 4. Integration readiness checklist
A domain may enter pilot only when all conditions are met:
- [ ] System owner and technical contact appointed
- [ ] API documentation and non-production endpoint supplied
- [ ] Written authorization and permitted data scope recorded
- [ ] Data classification, privacy and retention approved
- [ ] System of record and canonical field mapping approved
- [ ] Service authentication configured
- [ ] Secrets stored in an approved secret manager
- [ ] Network and TLS requirements approved
- [ ] Schema validation, idempotency and retry behavior tested
- [ ] Audit trail and correlation IDs verified
- [ ] Reconciliation and exception handling tested
- [ ] Business owner signs off UAT
- [ ] Security findings remediated or formally risk-accepted
- [ ] Rollback, backup and incident response documented

## 5. Pilot sequence
1. Inventory actual source applications and assign owners.
2. Select one low-risk, read-only source domain.
3. Provision an isolated development/test environment.
4. Configure identity, secrets, gateway, logging and monitoring.
5. Map source fields to the canonical model and validate sample data.
6. Run contract, integration, access-control, failure and reconciliation tests.
7. Complete UAT and independent security review.
8. Record go / hold / remediate with approver and evidence.
9. Only after written production authorization, repeat controls in production.

## 6. Minimum test scenarios
| Test | Expected result |
|---|---|
| Valid authorized request | Accepted and correlated |
| Missing or expired token | 401; no data returned |
| Authenticated but unauthorized role | 403; event logged |
| Invalid schema | 400/422; rejected or quarantined |
| Duplicate idempotency key | No duplicate write |
| Source unavailable | Bounded retry and alert |
| Stale data | Freshness warning and exception queue |
| Reconciliation mismatch | Exception raised; no silent overwrite |
| Privileged action | Strong authentication and audit event |
| Restore exercise | Recovery meets approved RTO/RPO |

## 7. Change and release control
Every release requires peer review, tests, change ticket, approval, deployment window, rollback plan, named operator and post-deployment validation. Database migrations must be reviewed and versioned.

## 8. Production acceptance criteria
- Signed charter and accountable owners
- Approved architecture and interface contracts
- Approved data mapping and privacy/security assessment
- Successful UAT and reconciliation
- No unresolved critical/high security findings unless formally risk-accepted by the authorized body
- Monitoring, incident response, backup and disaster recovery ready
- Support ownership and escalation rota published
- Formal go-live approval

## 9. Current execution status
The repository contains design artifacts only. No live endpoint, source credentials, operational data feed or production integration is asserted as active. The appointed system and data owners must provide authorized non-production connection details through a secure channel and approve the pilot scope.

## 10. ICOR data integration controls
- Economic ICOR is incremental capital formation divided by incremental output. Both measures must use the same scope, period, currency and approved price basis.
- Constant-price observations must include an approved base year and methodology version.
- Incremental output must be positive; zero or negative output change is quarantined for methodology review and is not assigned a normal ICOR value.
- Every observation requires source reference, named data owner, validation status and approval reference before publication as actual.
- Project NPV, IRR, DSCR and payback are stored as separate project cash-flow metrics; they are not alternate ICOR formulas.
- Public dashboards may display only approved aggregates. Restricted finance, personal, contract and counterparty data remain in authorized internal systems.
- The OpenAPI and SQL artifacts are design templates. They do not imply a live API, database or vendor connection.

## 11. Artifact index
- openapi.yaml — API contract reference
- schema.sql — PostgreSQL reference schema
- README.md — this runbook
- ICOR data integration guide — data mapping, controls and readiness


## 12. OceanSight Marine Integration Pilot

**Scope:** OceanSight dashboard as a read-only consumer of Trinity identity, marine KPI read model and audit service. This is an implementation specification, not a declaration that a backend or data source is live.

### 12.1 Initial pilot domains
1. Marine facility registry and candidate location screening.
2. Capture fisheries landing and vessel/landing traceability.
3. Aquaculture production, stocking, mortality and water-quality observations.
4. Processing yield, food-safety and batch records.
5. Cold-chain temperature, inventory and dispatch.
6. Approved KPI summary and audit visibility.

Start with one domain and one controlled pilot region. Candidate locations must retain the candidate status until formal feasibility, land, permit, safeguards and investment approvals are evidenced.

### 12.2 Backend endpoints required
- GET /api/v1/oceansight/session
- GET /api/v1/oceansight/kpis?domain=marine&period=2025&region=national&segment=integrated
- GET /api/v1/oceansight/audit/events?resource=oceansight&limit=12
- GET /api/v1/oceansight/health

The static GitHub Pages client is configured with an empty API base URL by default. Configure it only after the API gateway, identity provider, CORS/cookie policy, TLS, monitoring and production environment have passed acceptance. No secret, access token or database credential may be placed in the repository.

### 12.3 Identity and access
Use the enterprise identity provider through OIDC. The API validates the session and permission on every request. Proposed permission keys include:
- marine.kpi.read.summary
- marine.kpi.read
- marine.aquaculture.read
- marine.finance.read
- marine.esg.read
- marine.dataquality.read
- audit.read
- system.health.read

Enforce region, facility and data-classification scopes server-side. A role displayed in the browser is informational only and must never grant access by itself. Use MFA, short-lived sessions, secure HttpOnly cookies, SameSite protection, CSRF defenses where applicable, rate limiting and session revocation.

### 12.4 Audit and data integrity
Log authentication, authorization decisions, KPI reads, denied requests, data corrections, approvals and administrative changes. Each event needs a unique ID, UTC timestamp, actor/service identity, action, resource, scope, outcome and correlation ID. Do not log secrets or unnecessary personal data. The SQL reference schema includes an append-only trigger for audit rows; database owner/superuser access must remain separately controlled and monitored.

### 12.5 Acceptance evidence
- Source-to-KPI reconciliation signed by each data owner.
- Role/scope negative tests, including cross-region and restricted-data denial.
- Audit completeness test for successful and denied requests.
- Data freshness and stale-data behavior test.
- Penetration test, dependency scan and privacy/security review.
- Backup restore and disaster-recovery exercise.
- Business owner UAT and formal production go-live approval.

**No production activation** until all evidence is reviewed and approved by the accountable system owner, data owners, security lead and executive sponsor.
