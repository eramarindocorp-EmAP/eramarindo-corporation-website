# Trinity Financial Command Center — Backend Foundation

**Status: architecture and implementation foundation; not a production-connected service.**

This directory establishes the backend contract and controls for the Oil & Gas Trinity Financial Command Center. It is deliberately separate from the GitHub Pages front end.

## Included
- `openapi.yaml`: versioned API Gateway contract for portfolio, KPI, treasury, audit, document and data-ingestion operations.
- `schema.sql`: PostgreSQL reference schema with tenant/entity scoping, role assignments, approval workflow, append-only audit events, treasury ledger and document metadata.
- `RBAC.md`: role matrix, segregation of duties and maker-checker rules.
- `INTEGRATION.md`: reference architecture, live monitoring/event flow, security baseline, operations and go-live gates.
- `.env.example`: variable names only; no secrets.

## Deployment boundary
GitHub Pages serves static files and cannot host this API, database, private documents, secrets or background workers. The backend must be deployed separately to an approved runtime and private network. No Vercel, cloud account, database, identity provider, bank, ERP, SCADA or document store has been provisioned or connected by this commit.

## Required before a production deployment
1. Approve the hosting/runtime, data residency, network topology and disaster-recovery design.
2. Provision PostgreSQL with encryption at rest, TLS, private networking, backups and tested point-in-time recovery.
3. Select an OIDC identity provider; register confidential clients and configure MFA. Store client secrets in a managed secret store, never in Git.
4. Implement token validation, authorization middleware, tenant/entity scoping, rate limits, input validation and idempotency.
5. Implement transactional maker-checker approvals and immutable audit export to a separately controlled destination.
6. Connect approved ERP/SCADA/treasury/document sources through allow-listed adapters; validate source ownership, freshness, units and reconciliation.
7. Complete penetration testing, threat modeling, privacy/legal review, HSE/OT security review and business-continuity testing.
8. Obtain formal business-owner sign-off before enabling any write endpoint or real-money instruction.

## Local database preparation
Review `schema.sql` with the database/security owner before applying it. It is a reference migration, not a substitute for environment-specific DBA review. Run migrations through a controlled deployment identity and retain the migration log.

## API contract
The OpenAPI file is the canonical interface contract. Keep breaking changes versioned under `/api/v1`; require compatibility review before changing financial, approval or audit schemas.

## Data classification
- Public: approved corporate summaries and non-sensitive static content.
- Internal: department KPIs, project status, operational summaries.
- Confidential: budgets, forecasts, counterparties, contracts and treasury positions.
- Restricted: credentials, bank instructions, personal data, security logs and privileged audit evidence.

Never expose Confidential or Restricted records through the public GitHub Pages site.
