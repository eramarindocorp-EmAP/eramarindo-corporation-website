# Trinity Energy Command Center — Integration & Activation Plan

Status: architecture and API specification only. No production integration or operational data feed is active.

## 1. Current verified implementation

- Public reader route: /indonesia-1-million-bopd/command-center/
- Shared 38-slot project register sourced from the BOPD masterplan data file.
- Portfolio charts and cluster targets are explicitly labelled planning targets.
- National lifting figure is a dated public snapshot, not a real-time measurement.
- No field-level, well-level, finance or operator API has been connected.
- No user authentication or private access control is enforced by this static page.

## 2. Target system boundaries

### Public publication layer

GitHub Pages presents only source-cleared data approved for external publication. The public layer must never fetch confidential APIs directly, hold API secrets, or expose restricted project or investor records.

### Private operational layer

A separate authenticated API and database will hold project, asset, well, production, financial, risk, decision and audit records. Backend deployment, identity provider, database hosting, security review and data-sharing rights require formal approval.

## 3. Work packages

| Package | Scope | Exit evidence |
|---|---|---|
| WP-01 Data ownership | Source owners, lawful authority, DSA/NDA and data classification | Signed data-owner and disclosure matrix |
| WP-02 Identity & RBAC | OIDC, MFA, user provisioning, project scope and maker-checker | Pen-tested access-control test suite |
| WP-03 Data platform | Canonical IDs, ingestion batches, schema validation, lineage and audit | Reconciled sample dataset and lineage report |
| WP-04 Production integration | Production/lifting basis, unit, period, source timestamp and operator validation | Source-approved API/ETL and signed measurement definition |
| WP-05 Project controls | Stage-gates, milestones, evidence, decision log and portfolio reporting | Approved workflow and project acceptance tests |
| WP-06 Restricted finance | CAPEX/OPEX, cash flow, NPV, IRR, DSCR and financial segregation | Finance controller and IC sign-off |
| WP-07 Cyber & resilience | Secrets, encryption, backups, monitoring, incident response and recovery | Independent security assessment |
| WP-08 Public publishing | Aggregate-only projection, disclosure review and cache control | Approved public-release record |

## 4. Production measurement contract

Every measurement must carry:

- Source system and source record identifier.
- Asset/field/well canonical identifiers where permitted.
- Measurement type: production or lifting.
- Hydrocarbon: crude, condensate, NGL or gas.
- Numeric value, unit and conversion rule.
- Period start/end and timezone.
- Source-recorded timestamp and platform-received timestamp.
- Averaging method: daily total, daily average, monthly average or instantaneous.
- Validation status, reviewer, timestamp and evidence reference.

Do not combine crude, condensate, NGL, gas-equivalent, gross and net entitlement without an explicit and auditable calculation basis.

## 5. Ingestion lifecycle

1. Registered source authenticates using a dedicated machine credential.
2. API validates schema, source status, timestamp, unit and idempotency key.
3. Accepted data enters quarantine with validation status unreviewed.
4. A separate authorised reviewer reconciles it against source evidence.
5. Validated records become available only to users with the proper role and scope.
6. A separately approved publication job creates public aggregates.
7. Audit event, data lineage and source version remain retained.

## 6. Service-level targets to negotiate

The following are design targets, not current service guarantees:

- Public snapshot refresh: source-dependent; publish only after validation and approval.
- Private API availability: target 99.5% monthly after production acceptance.
- Ingestion acknowledgement: target under 60 seconds for normal batch sizes.
- Critical security event alert: target under 15 minutes.
- Recovery point and recovery time: set after business-impact assessment and approval.

## 7. Release gates

No live-data activation before:
- Written data-sharing authority and source owner approval.
- Security architecture, threat model and independent penetration test.
- RBAC and segregation-of-duties acceptance.
- Measurement-basis and data-lineage reconciliation.
- Backup, disaster recovery and monitoring tests.
- Formal change approval and public/private disclosure sign-off.
