# Independent Security Assurance Package — REE Backend

**Status:** Prepared for independent execution; NOT an audit report.  
**System:** Eramarindo Rare Earth Elements (REE) Backend  
**Control record:** GitHub Issue #19  
**Related implementation:** Pull Request #20

## 1. Purpose and independence
This package defines the minimum scope and evidence required from a security assessor. The implementer must not self-certify this review as independent. The assessor must be appointed by the project owner, disclose conflicts of interest, identify the tested commit, and sign the final report.

### Temporary central-management arrangement
Until dedicated independent specialists are available, the interim assessor and security review panel may be drawn from Eramarindo central management experts on a temporary assignment.

This is an **internal independent-from-implementation review**, not an external third-party certification or assurance opinion. The following safeguards are mandatory:
- The interim lead and reviewers must not have authored, implemented, tested, or approved the specific REE backend controls under review.
- The project owner records each person's name, role, relevant competence, assignment period and written conflict-of-interest declaration before access is granted.
- Any reviewer with a delivery, design, financial or personal conflict must recuse themselves from the affected control and finding.
- At least two reviewers participate in material security conclusions; the technical implementer may explain the design but cannot determine the final finding severity or close their own finding.
- The interim panel reports findings directly to the executive risk owner and preserves evidence, dissent and remediation/retest history.
- Qualified penetration testing must be conducted only by personnel competent for the approved scope, in an isolated non-production environment and under written authorization. If the temporary panel lacks that competence, it must limit its work to review and coordinate a qualified tester; it must not claim a penetration test was performed.
- When dedicated independent specialists become available, they must perform a fresh review or formally validate the interim report and retest evidence. Interim internal review does not waive that handover.

Appointment is temporary and does not itself mean the review has started or passed. Names, declarations, scope, dates and report evidence must be recorded in Issue #19.

No production endpoint, production identity provider, live user account, real project data, or production database may be tested. Testing requires written authorization and an isolated test environment.

## 2. In-scope components
- FastAPI route and dependency authorization.
- OIDC/JWT RS256 validation, issuer/audience/time claims, JWKS retrieval and cache behavior.
- Role-based access control and project membership lifecycle.
- Cross-project isolation, IDOR/BOLA, revoked membership and object-level authorization.
- Pydantic request validation, allowlists, SQL injection resistance and transaction boundaries.
- Audit-event creation, append-only behavior, visibility and export limitations.
- PostgreSQL ownership, grants, schema privileges, extension privileges and separation of administrator, migrator and runtime roles.
- Docker runtime hardening, health endpoints, localhost binding and container privilege settings.
- GitHub Actions workflow, dependency integrity, secret exposure and build provenance.
- Operational controls: rate/size limits, protected logs, retention, alerting, backup/restore and incident response readiness.

## 3. Required assessment activities

| ID | Activity | Minimum evidence |
|---|---|---|
| SEC-01 | Architecture and threat-model review | Data-flow diagram, trust boundaries, threat register |
| SEC-02 | Authentication review | JWT/JWKS test results; invalid issuer, audience, signature and time-claim cases |
| SEC-03 | Authorization review | Role/endpoint matrix; deny-by-default evidence |
| SEC-04 | Object-level authorization | IDOR/BOLA and cross-project isolation test results |
| SEC-05 | Input and API review | Validation, injection, oversized payload and error-handling results |
| SEC-06 | Database privilege review | Effective grants, ownership, role attributes, DDL-denial evidence |
| SEC-07 | Audit integrity review | Trigger behavior, privileged bypass limitations, export and retention controls |
| SEC-08 | Container and CI review | Image/user/capability settings, dependency and workflow findings |
| SEC-09 | Authorized penetration test | Written authorization, isolated target, scope, methods and reproducible findings |
| SEC-10 | Retest | Evidence that each finding is fixed or formally risk-accepted by authorized governance |

## 4. Severity and release criteria
Use a recognized severity method such as CVSS v4.0, with business impact stated separately.
- **Critical / High:** must be remediated and independently retested; no unresolved Critical or High findings permitted for release.
- **Medium:** remediation required before release unless a named risk owner approves a time-bound exception with compensating controls.
- **Low / Informational:** document and assign an owner or rationale for acceptance.

A risk acceptance must identify the finding, impact, compensating control, accountable owner, expiry/review date and approval evidence. The implementer cannot approve their own exception.

## 5. Assessor report template
The independent assessor must provide:
1. Assessor identity, organization, qualifications and conflict-of-interest statement.
2. Written authorization reference and exact scope.
3. Tested environment and immutable commit SHA.
4. Dates, tools/methods and limitations.
5. Executive summary and overall conclusion.
6. Finding register: ID, severity, affected component, impact, reproduction steps, evidence, recommendation and owner.
7. Retest status for every finding.
8. Explicit statement on unresolved Critical/High findings.
9. Residual risks and recommended compensating controls.
10. Signed final report and evidence index.

## 6. Current known limitations to verify
- Default OIDC configuration is intentionally non-production (.invalid); authentication cannot be considered production-ready until an approved issuer, audience, JWKS and claim mapping are configured and tested.
- An append-only database trigger does not protect audit history against a database superuser or owner with sufficient privileges. Independent export to separately controlled storage and privileged-access monitoring remain required.
- GitHub Actions CI uses an ephemeral test database and does not constitute production infrastructure assurance.
- GitHub Pages is static hosting and is not a runtime host for the FastAPI/PostgreSQL backend.
- Production WAF/gateway controls, rate/size limits, central protected logging, alerting, backup/restore, secrets management, data residency and incident response must be verified in the selected hosting environment.

## 7. Sign-off record

| Role | Name / organization | Decision | Date | Evidence |
|---|---|---|---|---|
| Independent security assessor | Pending appointment | Pending | — | — |
| REE technical owner | To be assigned | Pending | — | — |
| Information security authority | To be assigned | Pending | — | — |
| Executive risk owner | To be assigned | Pending | — | — |

**Release decision:** BLOCKED until the independent assessment, remediation/retest, UAT, infrastructure controls and formal approvals are evidenced in Issue #19.
