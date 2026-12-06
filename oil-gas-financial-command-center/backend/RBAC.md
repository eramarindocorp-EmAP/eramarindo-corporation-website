# Trinity RBAC & Segregation of Duties

## Authorization principles
- Deny by default; grant least privilege for a defined entity, asset, project and time window.
- Authenticate with an approved OIDC provider and MFA. Authorization is enforced server-side on every request.
- A role assignment is not sufficient by itself: entity, project, data classification and action scope must also match.
- Separate request, review, approval, release and reconciliation.
- No user may approve their own request or bypass a configured approval threshold.
- Privileged access is time-bound, ticketed, logged and reviewed.
- Public website pages never receive backend credentials or confidential data.

## Proposed role matrix

| Role | Read portfolio/KPI | Create/update project data | Create treasury request | Review request | Approve | Release payment | Audit review | Manage users/config |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Board / Investment Committee | Yes | No | No | No | Investment gates only | No | Read | No |
| CEO / Executive | Yes | Limited | No | No | Delegated limits only | No | Read | No |
| CFO / Treasury Director | Yes | Yes | Yes | Yes, not own | Within delegation, not own request | Read | No |
| Treasury Maker | Scoped | No | Yes | No | No | No | No | No |
| Treasury Checker | Scoped | No | No | Yes | No | No | No | No |
| Authorized Approver | Scoped | No | No | No | Within assigned limit | No | No | No |
| Payment Releaser | Scoped | No | No | No | No | Yes, only approved instruction | No | No |
| Sector Director | Sector only | Sector scope | No | No | Sector operational approvals only | No | Read sector | No |
| Department Head | Department only | Department scope | No | No | No | No | No | No |
| Project Controls / Finance Analyst | Assigned scope | Forecast and cost data | No | No | No | No | No | No |
| Internal Audit / Risk | Read-only scoped | No | No | No | No | No | Yes | No |
| Legal / Compliance / HSE | Classified scope | Domain-specific records | No | No | Domain gate only | No | Read relevant | No |
| System Administrator | No business approval by default | Technical metadata only | No | No | No | No | Technical logs | Technical administration |

**Important:** This is a proposed control design. Delegation limits, named role holders and legal signatory authority must be approved in a formal Delegation of Authority (DoA) instrument. System administrators must not receive implicit treasury or investment approval rights.

## Mandatory maker-checker workflow
1. Maker creates a payment or transfer request with project/entity, beneficiary, currency, amount, purpose, supporting document references and idempotency key.
2. Server validates limits, beneficiary status, available approved budget, sanctions/compliance status and duplicate key.
3. Checker reviews source evidence and confirms beneficiary/account details independently.
4. Authorized approver approves or rejects within documented DoA limits. The requester cannot approve their own request.
5. Payment releaser transmits the instruction through an approved bank channel only after approval; the bank channel must independently authenticate and confirm.
6. Treasury reconciles bank confirmation and ledger posting. Exceptions remain open until resolved.
7. Every state transition is written to the append-only audit log in the same database transaction as the business change.

## Permission naming convention
Use explicit permissions such as:
- `portfolio.read`, `project.read`, `project.write`
- `kpi.read`, `kpi.ingest`
- `treasury.position.read`, `treasury.request.create`
- `treasury.request.review`, `treasury.request.approve`, `treasury.payment.release`
- `audit.read`, `documents.metadata.read`, `documents.upload`, `documents.approve`
- `iam.assignment.manage`, `system.configuration.manage`

Permission evaluation must include resource scope and data classification. Avoid broad wildcard grants in production.

## Access review
- Quarterly recertification for standard users.
- Monthly review for privileged roles and treasury roles.
- Immediate revocation on termination, role change or suspected compromise.
- Retain approval evidence and access-review outcomes according to the approved records-retention schedule.
