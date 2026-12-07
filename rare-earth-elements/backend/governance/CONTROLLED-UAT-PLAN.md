# Controlled User Acceptance Test Plan — REE Backend

**Status:** Test plan prepared; execution and sign-off pending.  
**Control record:** GitHub Issue #19  
**Test environment:** Isolated non-production environment only  
**Data policy:** Synthetic data only; no personal, confidential, commercially sensitive or live operational data.

## 1. Objectives
Validate that authorized business roles can perform approved REE project workflows, that unauthorized access is denied, project data is isolated, audit events are attributable, and operational recovery controls work before any production approval.

## 2. Temporary central-management UAT team
Until dedicated REE business, technical, security and operations personnel are available, the UAT team may be assigned temporarily from Eramarindo central management experts.

Minimum interim roles:
- **UAT coordinator:** controls the schedule, test register, evidence index and defect log.
- **Business acceptance representatives:** validate REE workflows and business outcomes; must not be the sole implementers of the features they accept.
- **Technical test lead:** executes approved technical scenarios and records immutable build/migration references.
- **Security witness:** observes access-control, isolation and audit tests; must not be the sole implementer of the controls being tested.
- **Operations representative:** witnesses health, recovery, backup/restore and operational readiness scenarios.
- **Executive risk owner:** resolves escalations and approves any permitted time-bound residual-risk treatment.

The project owner must record names, roles, competence, temporary assignment dates and conflict-of-interest declarations in Issue #19 before test access. A person may hold more than one role only where the separation of duties is not compromised; the same person must not execute and independently accept the same test. Central-management UAT is an internal acceptance exercise and does not replace independent security assurance.

When dedicated role-holders become available, the interim coordinator must transfer the test register, evidence, defects and decisions; incoming owners review and countersign the acceptance record.

## 3. Entry criteria
- [ ] Independent security review completed and report attached.
- [ ] No unresolved Critical or High security findings.
- [ ] UAT environment isolated from production and approved in writing.
- [ ] Approved test OIDC issuer/audience/JWKS configured for the test environment.
- [ ] Synthetic users and synthetic REE projects created.
- [ ] Test roles and expected permissions approved by business and security owners.
- [ ] Build commit SHA and migration version recorded.
- [ ] Backup/restore procedure and test evidence available.
- [ ] Test lead, business owner, technical owner and security witness appointed.

## 4. Core UAT scenarios

| ID | Scenario | Procedure / expected result | Evidence |
|---|---|---|---|
| UAT-01 | Service liveness | Call /health/live; service reports live without exposing secrets | Timestamped response |
| UAT-02 | Readiness | Call /health/ready with healthy dependencies; ready response; dependency failure must not report ready | Response and controlled failure evidence |
| UAT-03 | Authentication | Valid test identity with approved claims is accepted; invalid signature/issuer/audience/expired token is rejected | Sanitized request/result |
| UAT-04 | Project creation | Authorized role creates synthetic project; creator is assigned owner | Project ID and audit event |
| UAT-05 | Membership grant | Active owner grants an allowed synthetic user; membership becomes active | Before/after membership record |
| UAT-06 | Membership revoke | Active owner revokes membership; subsequent project access is denied | Revocation and denial evidence |
| UAT-07 | Cross-project isolation | User in Project A attempts to read/write Project B; access is concealed/denied | Request IDs and status codes |
| UAT-08 | Evidence workflow | Authorized user submits allowed evidence metadata; invalid category or malformed payload is rejected | Sanitized payload/result |
| UAT-09 | Risk workflow | Authorized user creates/updates permitted risk record; invalid values are rejected | Risk record and audit event |
| UAT-10 | Role restrictions | Each role attempts allowed and forbidden operations; deny-by-default behavior holds | Role/endpoint result matrix |
| UAT-11 | Audit visibility | Authorized auditor reads permitted audit events; ordinary roles cannot access restricted audit data | Query result and denial |
| UAT-12 | Audit append-only | Runtime role cannot update/delete audit rows; privileged bypass limitations are documented | SQL privilege and trigger test |
| UAT-13 | Database least privilege | Runtime role cannot create/alter/drop database objects; migration role can execute approved migrations only | Effective grants and negative tests |
| UAT-14 | Input boundaries | Oversized, malformed and unexpected fields are safely rejected without stack traces or secret leakage | Sanitized API responses |
| UAT-15 | Concurrency/idempotency | Concurrent duplicate membership operations produce consistent state without duplicate grants | Test log and final state |
| UAT-16 | Migration recovery | Test migration against disposable database; document rollback/recovery path | Migration logs |
| UAT-17 | Backup restore | Restore approved test backup to isolated target and validate data integrity | Restore log and validation |
| UAT-18 | Logging and alerting | Security-relevant events are captured, access-controlled and alert path is exercised | Event IDs and alert evidence |
| UAT-19 | Session/token lifecycle | Expired/revoked or invalid test credentials cannot continue protected access | Sanitized test output |
| UAT-20 | Release traceability | Deployed test artifact matches reviewed commit and dependency/build records | SHA, workflow run and artifact record |

## 5. Role-based test matrix

Execute positive and negative tests for every applicable role:
- board
- executive_sponsor
- project_director
- geology
- metallurgy
- finance
- legal
- esg_hse
- procurement
- auditor
- read_only

The business owner must approve the final role-to-action matrix before execution. Do not infer permissions from role names alone.

## 6. Defect handling
Each defect must record a unique ID, scenario, expected/actual result, severity, reproducible steps, sanitized evidence, owner, target fix, retest result and closure approval. Security defects must also be linked to the independent security finding register.

UAT cannot pass with unresolved Critical/High defects. Medium defects require remediation or a documented, time-bound risk acceptance from the authorized risk owner. Retesting must use the corrected immutable commit.

## 7. Exit criteria
- [ ] All mandatory scenarios executed; skipped tests have approved rationale.
- [ ] All role-based positive and negative tests recorded.
- [ ] Project isolation and membership revocation pass.
- [ ] Audit events are attributable and access-controlled.
- [ ] Runtime database identity has no DDL privileges.
- [ ] Backup restore and recovery test pass.
- [ ] No unresolved Critical/High defects or security findings.
- [ ] Medium residual risks have documented approval and expiry.
- [ ] Evidence is stored in access-controlled project records.
- [ ] Business, technical, security and operations sign-offs are complete.

## 8. Execution record

| Field | Value |
|---|---|
| UAT lead | Temporary central-management appointment pending name/declaration |
| Business owner | Temporary central-management appointment pending name/declaration |
| Security witness | Temporary central-management appointment pending name/declaration |
| Technical owner | Temporary central-management appointment pending name/declaration |
| Test environment | Pending provisioning |
| Build commit SHA | To be recorded at execution |
| Start / end date | Pending |
| Overall result | NOT RUN |
| Evidence location | To be recorded |

## 9. Formal acceptance

| Approver | Name | Decision | Date | Evidence / reference |
|---|---|---|---|---|
| Business owner | Pending | Pending | — | — |
| Technical owner | Pending | Pending | — | — |
| Information security | Pending | Pending | — | — |
| Operations owner | Pending | Pending | — | — |
| Executive risk owner | Pending | Pending | — | — |

**Production release remains blocked** until all entry/exit criteria are evidenced and the authorized approvers sign the acceptance record.
