# KEK PMO Integrated Digital Infrastructure — Phase V

**Owner context:** Eramarindo Corporation / PT. Eramarindo Anugerah Pratama  
**Project:** KEK & Integrated Shorebase 2,500 ha — site verification and project controls  
**Document status:** Technical blueprint, version 1.0  
**Implementation status:** Not deployed; no production API, database, identity provider or object storage has been activated by this package.

## 1. Purpose and boundaries

This blueprint evolves the Phase IV browser-local PMO register into a governed multi-user platform. It establishes a portable data model, API contract, access-control model, evidence chain and staged activation gates.

The public website remains hosted on GitHub Pages. GitHub Pages serves static public content and cannot provide the secure database/API, private file storage, server-side authorization or shared audit ledger required for an operational multi-user PMO. The authenticated workspace and data services must therefore be separately hosted after provider approval.

Do not store or publish land-title scans, personal identity numbers, bank details, bid prices, executed contracts, restricted coordinates, credentials, tokens or confidential financial data in the public repository.

## 2. Architecture layers

1. **Public presentation:** GitHub Pages, language switcher, day/night theme, approved public summaries and public non-sensitive documents.
2. **Authenticated workspace:** user interface protected by an external OIDC identity provider; no client-side secret keys.
3. **API gateway/application:** TLS, token validation, RBAC, tenant/project authorization, request validation, rate limits, idempotency, state-transition validation and audit event creation.
4. **Data services:** PostgreSQL for structured records; private object storage for files; GIS metadata and spatial datasets; optional notification and integration workers.
5. **Operations/security:** secret manager, observability, backup and restore, vulnerability management, incident response, retention and access recertification.

## 3. Provider-neutral deployment decisions

The database baseline is PostgreSQL to preserve portability. It is not a decision to provision a particular vendor account. The API runtime, PostgreSQL hosting, object storage, OIDC provider, region/data residency, backup retention, recovery objectives, DNS and operational owner must be approved before Gate 1.

GitHub repository source and GitHub Pages deployment do not become the production system of record. Production secrets must be injected by the hosting platform secret manager and must never be committed to source control.

## 4. Core logical entities

- tenants, app_users, tenant_memberships: organizational boundary, external identity mapping and role assignment.
- projects: project namespace and lifecycle.
- work_packages, procurement_lots, milestones: execution registers.
- decision_gates, decisions, risk_items, permit_access: governance and compliance.
- evidence_records: metadata and integrity information for private file objects.
- audit_events: append-only record of meaningful state changes and privileged reads.
- restricted_financial_commitments: separate, narrowly authorized financial controls.

Operational tables are tenant-scoped and project-scoped. The API must derive the tenant and scope from the verified identity/session and membership records, not trust a tenant identifier supplied by the browser alone.

## 5. Identity and authorization

Use OIDC Authorization Code flow with PKCE for browser clients. MFA is mandatory for administrators, approvers, finance access and auditors. Accounts must support provisioning, role change, suspension, session revocation and removal.

Baseline roles are Platform Administrator, Project Director, PMO Manager, Work Package Owner, Procurement / Legal / HSE, Independent Reviewer, Auditor and Viewer.

Roles are only one layer. Every request must also enforce tenant scope, project scope, assigned work package, data classification and segregation-of-duties rules. A user who prepares a high-risk item must not approve the same item. Independent assurance must remain separate from the preparer/vendor.

Database Row-Level Security (RLS) is defence in depth. The trusted API sets app.tenant_id transaction-locally only after checking identity and active membership. Runtime database credentials must not have BYPASSRLS or superuser privileges.

## 6. API principles

- Base URL is a deployment placeholder until a secured domain and runtime are approved.
- Use versioned routes (/v1) and JSON schemas.
- Use Authorization: Bearer with a verified OIDC access token.
- Enforce explicit CORS origins; never combine wildcard origins with credentialed requests.
- Validate body, query and path parameters server-side.
- Use pagination, stable sorting, request correlation IDs and rate limits.
- Require idempotency keys for imports and other retryable mutations.
- Use optimistic concurrency (version or ETag) to prevent silent overwrites.
- Validate state transitions on the server; frontend control visibility is not authorization.
- Mutations and approvals must create audit events in the same database transaction.
- Return sanitized errors without stack traces, SQL details or internal secrets.

## 7. Document and evidence controls

File bytes reside in a private object store. PostgreSQL stores metadata, storage key, version, classification, SHA-256 checksum, malware scan status, uploader, timestamps and linked project/WP/gate/risk records. A public URL is never stored as the canonical access path.

Upload process:
1. User requests an upload authorization.
2. API checks evidence:create, project scope, quota and classification.
3. API returns a short-lived, single-object upload instruction.
4. File is uploaded to quarantine storage.
5. Malware scan, MIME/type/size validation and checksum verification run.
6. API records verified evidence metadata and an audit event.
7. Download authorization is checked on every request; short-lived signed access is issued.

## 8. Geospatial controls

Use GeoJSON WGS84 / EPSG:4326 for exchange as required by the Phase II specification. Use a suitable metric projected CRS for area, distance and engineering calculations. Record survey date, source, scale/accuracy, vertical datum where applicable, CRS, transformation method, custodian, licence and validation status. Enforce ring closure, geometry validity, hole containment, multipolygon grouping, topology checks and metadata completeness. Do not expose actual cadastral boundaries or sensitive infrastructure coordinates on the public page.

## 9. Audit and observability

Audit fields: event ID, tenant ID, project ID, actor ID, actor role, action, entity type/ID, event time in UTC, result, request ID, source IP/device metadata where lawful, and before/after digest or redacted delta. Audit events are append-only. Access to audit exports is itself logged. Protect logs against modification and establish approved retention and review procedures.

System telemetry must distinguish application events, authentication events, API errors, security alerts, database operations and file scan results. Do not log access tokens, passwords, secret values, raw identity documents or full confidential payloads.

## 10. Financial and confidential records

Financial commitments, vendor bids, invoices, bank instructions and payment records require a restricted domain, separate scopes, maker-checker workflow, approval thresholds and audit review. This Phase V public package exposes no financial amounts, account details or transaction endpoints. The restricted_financial_commitments table is a schema placeholder only and requires separate authorization and legal/finance design before use.

## 11. Resilience and operations

Before production:
- Define RPO/RTO with the system owner.
- Encrypt and retain backups in a separately controlled environment.
- Perform documented restore tests.
- Define patch/vulnerability SLAs and incident response.
- Establish alert ownership and escalation.
- Review identity, access and privileged operations periodically.
- Test tenant isolation, authorization bypass, injection, CSRF (where cookie sessions are used), file upload abuse, backup restore and audit immutability.

## 12. Phase V activation gates

| Gate | Required evidence | Exit condition |
|---|---|---|
| G0 Architecture approval | Signed scope, RACI, data classification, system owner | Approved architecture baseline |
| G1 Provider & identity | Provider selection, region, OIDC, MFA and domain | Approved accounts and secure identity |
| G2 Environment security | TLS, secret manager, CORS, logging, backup, DR | Security configuration reviewed |
| G3 Schema & migration | Migration review, RLS tests, seed data validation | Database baseline accepted |
| G4 Application integration | API integration, RBAC, workflow, evidence service | End-to-end test evidence |
| G5 UAT & assurance | User acceptance, security test, restore drill | Findings closed or accepted |
| G6 Controlled go-live | Operational owner, support, monitoring, rollback | Formal go-live authorization |

## 13. Migration from Phase IV

1. Export browser-local workspace JSON/CSV from the designated custodian device.
2. Hash and register each source export; record export time and custodian.
3. Run schema validation and mapping preview; do not directly overwrite live records.
4. Resolve duplicate IDs, invalid status values, date formats and missing evidence references.
5. Import to a staging tenant/project with source_system=phase_iv_local.
6. Reconcile counts, progress values and record links; obtain PMO owner sign-off.
7. Promote to production only after Gate 3/4 acceptance and retained migration evidence.

The browser-local source remains a working copy until a controlled migration is approved. Never describe it as centrally synchronized.

## 14. Acceptance criteria

- A user cannot read or mutate another tenant's records by changing IDs or request parameters.
- A Viewer cannot create/update records or view restricted evidence.
- Gate decisions require an authorized role and valid state transition.
- Every mutation creates an audit record; audit records cannot be modified through runtime privileges.
- Uploads remain quarantined until scan/validation passes.
- Expired/revoked sessions cannot access APIs.
- Imports are idempotent and produce validation/reconciliation reports.
- Backup restore meets approved RPO/RTO.
- No secrets or restricted records appear in the public repository, website bundle or logs.

## 15. Decision register still open

The following require authorized decisions before implementation: hosting/database provider, API runtime, OIDC provider, region/data residency, document storage, DNS/domain, security owner, privacy/legal assessment, RPO/RTO, budget authority, user roster, delegated approval matrix and support model.
