# Project Management Pilot — Readiness Checklist

**Domain:** Project Management  
**Source system:** Not yet identified  
**Environment:** Preparation / non-production  
**Current state:** Inventory and data ownership preparation

## A. System inventory
- [ ] Identify project management system(s) actually used.
- [ ] Confirm primary system of record for project master and WBS.
- [ ] Confirm hosting model, vendor, environment and technical owner.
- [ ] Identify schedule/progress, cost, procurement, asset/output and document sources.
- [ ] Obtain current data dictionary, interface specifications and sample schema.
- [ ] Record system classification, retention and backup requirements.

## B. Data ownership
- [ ] Appoint accountable owner for project master/WBS.
- [ ] Appoint owner and steward for schedule and progress.
- [ ] Appoint Finance owner for budget, commitments and actual capital values.
- [ ] Appoint SCM owner for procurement and contract commitments.
- [ ] Appoint Operations/Asset owner for physical output and asset evidence.
- [ ] Appoint IT system owner and Security/IAM approver.
- [ ] Appoint ICOR methodology authority.
- [ ] Document delegation, approval limits and escalation path.

## C. Data definition and mapping
- [ ] Define stable project ID and hierarchy rules.
- [ ] Define project reporting period, cut-off and time zone.
- [ ] Define baseline versioning and progress measurement method.
- [ ] Distinguish approved budget, commitments, actual expenditure and capital formation.
- [ ] Define output measure and its unit; document evidence and source.
- [ ] Approve currency, unit, current/constant price basis and base year.
- [ ] Approve source-to-target mapping and transformation version.
- [ ] Confirm ICOR comparability of numerator and denominator.

## D. Security and access
- [ ] Obtain written access authorization from system owner.
- [ ] Use non-production endpoint and read-only access first.
- [ ] Use synthetic or authorized anonymized test data.
- [ ] Provision secrets only through approved secret manager.
- [ ] Confirm TLS, identity, RBAC, audit logs and network restrictions.
- [ ] Confirm no confidential or personal data enters public static pages.

## E. Test and release
- [ ] Schema and data type tests pass.
- [ ] Completeness, duplicate, freshness and referential integrity tests pass.
- [ ] Finance/SCM/Operations reconciliation evidence is accepted.
- [ ] Invalid and exception records are quarantined.
- [ ] PMO, Finance, SCM and Operations UAT sign-offs are recorded where applicable.
- [ ] Security and internal audit reviews completed.
- [ ] Rollback, monitoring, incident response and support owner assigned.
- [ ] Formal production go-live approval recorded.

## Status policy
- TBD: not yet confirmed.
- PENDING: awaiting owner, evidence or approval.
- VALIDATED: evidence checked by authorized owner.
- APPROVED: formal approval reference recorded.

Do not represent TBD/PENDING as completed. No source connection is authorized by this checklist alone.
