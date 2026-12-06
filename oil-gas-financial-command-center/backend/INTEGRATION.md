# Trinity Integration & Operations Blueprint

## Reference architecture

`Web / Mobile UI` → `API Gateway / WAF` → `OIDC Authentication` → `Authorization + Policy Enforcement` → `Domain Services` → `PostgreSQL`

Domain services:
- Portfolio & project finance
- KPI ingestion and monitoring
- Treasury requests, approvals and reconciliation
- Document metadata and controlled object storage
- Audit event writer and export
- Notification and exception management

External adapters are isolated behind allow-lists and service identities:
- ERP / accounting / procurement
- SCADA / historian / production reporting (read-only boundary by default)
- Bank / payment service
- Market and commodity data
- Document management / object storage
- Trinity HRIS / identity directory

Do not connect an operational-technology network directly to a public web application. Use an OT DMZ, one-way/read-only data transfer where feasible, protocol allow-lists, asset inventory and monitored gateways. Financial write actions must never be initiated from SCADA telemetry.

## Real-time monitoring model
Each incoming event should carry:
- `event_id` (globally unique), `source_system`, `source_record_id`
- `entity_id`, `asset_id`, `project_id`, `department_id` where applicable
- `event_type`, `occurred_at`, `received_at`, `schema_version`
- `value`, `unit`, `quality_status`, `correlation_id`

Processing controls:
1. Authenticate the source using mTLS or signed service credentials.
2. Validate schema, unit, timestamp, source authorization and allowed asset scope.
3. Deduplicate by source + source_record_id/event_id.
4. Quarantine invalid, stale, out-of-range or unreconciled records.
5. Persist raw event metadata and normalized records with lineage.
6. Publish approved KPI updates to the dashboard with freshness timestamp and source label.
7. Raise threshold alerts with severity, owner, SLA, acknowledgement and closure evidence.
8. Reconcile financial figures to the system of record before they are used for reporting or approvals.

Display explicit states: **LIVE**, **DELAYED**, **STALE**, **QUARANTINED**, **MANUAL**, **DEMO**. A last-known value must never be presented as live without a freshness indicator.

## Treasury domain
Treasury services should maintain:
- Bank account register (masked account identifiers; no credentials).
- Cash positions by legal entity, bank, currency and value date.
- Cash forecast with source and confidence classification.
- FX and interest-rate exposures and approved hedging records.
- Payment/transfer requests, beneficiary verification and approval evidence.
- Bank statement imports, reconciliation status and exception queue.
- Debt facility register, maturity calendar, covenant tests and headroom.

A payment request is not a bank instruction. Production release requires an independently secured bank integration, bank-side authentication, limits, dual control and explicit authorized sign-off. This repository does not contain bank credentials or payment connectivity.

## Document management
Store binary files in a private, access-controlled document repository—not in the public GitHub Pages folder or a public Git repository. The database stores metadata, classification, owner, version, checksum, retention category, access policy and repository object key. Enforce malware scanning, file-type/size limits, encryption, legal hold, versioning, approval and download audit. Public QR codes may resolve to a sign-in page or document metadata landing page only; never embed a private document token in a QR code.

## Audit trail
Record actor/service identity, action, resource, entity scope, request/correlation ID, timestamp, outcome, reason, before/after hashes or approved change summary, source IP/device context where lawful, and approval chain. Audit events are append-only to application roles. Export periodically to a separately administered immutable/WORM destination; database administrators must not be able to silently rewrite the external evidence. Do not log passwords, tokens, bank credentials, full account numbers or unnecessary personal data.

## Security baseline
- TLS 1.2+ in transit; encryption at rest with managed keys.
- OIDC/OAuth 2.1 authorization-code flow with PKCE for user clients; short-lived access tokens and rotation/revocation policy.
- MFA for all privileged and finance users.
- Server-side RBAC/ABAC, entity scoping and segregation of duties.
- WAF, rate limits, request size limits, strict CORS allow-list and security headers.
- Parameterized SQL, schema validation, output encoding and dependency scanning.
- Secrets manager; never commit secrets or place them in browser code.
- Centralized security monitoring, alerting, backup and recovery tests.
- OT/IT segmentation and read-only operational telemetry boundary.

## Environment variables
Use `.env.example` as a variable-name checklist. Actual values belong in a managed secret store and deployment environment, never in GitHub Pages or source control.

## Go-live gates
- [ ] Business owner and system owner appointed
- [ ] Data owner, classification, retention and data residency approved
- [ ] Hosting, network and disaster recovery approved
- [ ] OIDC provider and MFA configured and tested
- [ ] RBAC/DoA and maker-checker tested
- [ ] Database migration reviewed and applied
- [ ] Source adapters authorized and reconciled
- [ ] Audit export and retention tested
- [ ] Penetration test and security review passed
- [ ] UAT, financial-model validation and operational sign-off completed
- [ ] Incident response and rollback procedures rehearsed

## Operational status
This blueprint is committed as source documentation. It does not mean that any live data source, backend runtime, database, OIDC provider, bank, ERP, SCADA or document store is currently connected.
