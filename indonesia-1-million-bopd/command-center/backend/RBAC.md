# RBAC & Access-Control Specification

Status: design specification only. Not enforced by the public GitHub Pages reader.

## 1. Identity

- Use an approved OIDC provider and validate issuer, audience, signature, expiry, nonce and subject server-side.
- Link identities by immutable (issuer, subject), not email alone.
- Require MFA for privileged roles.
- Disable accounts promptly on termination or suspension.
- Use short-lived access tokens and server-side session revocation.

## 2. Roles

| Role | Scope | Allowed actions |
|---|---|---|
| PUBLIC_READER | Published public aggregates | Read cleared snapshots and public project summaries |
| PMO_ANALYST | Explicitly assigned projects | Read/write project metadata, milestones, issues and evidence references |
| TECHNICAL_AUTHORITY | Assigned projects and technical data | Review technical records and submit validation/sign-off |
| FINANCE_CONTROLLER | Assigned project financial workspaces | Prepare/review finance models; no self-approval |
| INVESTMENT_COMMITTEE | Approved investment packs | Record formal gate decisions within delegated authority |
| SYSTEM_ADMIN | Technical platform operations | Manage accounts/configuration; no business approval override |

## 3. Segregation of duties

- A requester cannot approve their own stage-gate decision.
- A model preparer cannot be the sole reviewer and approver of that model.
- System administrators cannot approve commercial, investment or production-validation decisions.
- A public publisher cannot publish a restricted record without a separate disclosure approval.
- Source-system credentials are unique per data source and are not shared between human users.

## 4. Project scope

Project membership is explicit and time-bound. A role without an assigned project scope must not receive project-level private data. Portfolio-wide access requires a named approval and periodic recertification.

## 5. Data classification

- Public: source-cleared national snapshots and approved summaries.
- Internal: working portfolio metadata and non-sensitive project controls.
- Confidential: counterparties, commercial discussions and project financial models.
- Restricted: credentials, operator production feeds, personal data, security-sensitive and legally restricted records.

## 6. Audit requirements

Log actor, role, action, entity, prior/new version hashes, reason, request/correlation ID, timestamp and approval reference. Never log secrets, full access tokens or unnecessary personal data. Audit logs must be append-only to the application role, retained under an approved schedule and independently monitored.

## 7. Minimum security tests

- Cross-project read/write denial.
- Expired/revoked token denial.
- Role escalation and forged project-scope denial.
- Maker-checker self-approval denial.
- Replay and duplicate ingestion denial.
- Restricted finance data leakage prevention.
- Public disclosure gate and cache invalidation test.
- Administrator cannot bypass business approval workflow.
