# ICOR TRINITY — PROJECT MANAGEMENT
## Assessment Execution Control Plan

**Status:** Controlled planning document — pending Management Pusat approval  
**Appointment authority:** Management Pusat  
**PIC:** To be appointed by Management Pusat  
**Schedule:** To be approved after PIC appointment  
**Scope:** Discovery, governance, data validation and readiness decision. This plan does not authorize production access or integration.

## 1. Purpose
Provide a single controlled work plan for the Project Management assessment. The plan defines workstreams, deliverables, dependencies, evidence, gate criteria and escalation. All execution status must be updated only by the appointed PIC using verified evidence.

## 2. Execution principles
- One accountable owner per action; PIC appointments are made by Management Pusat.
- No activity is marked complete without verifiable evidence and reviewer confirmation.
- Unknown information is recorded as TBD / Not Verified, not inferred.
- Public website and public GitHub repository contain only approved, non-sensitive guidance and synthetic examples.
- Production credentials, personal data, restricted project records and confidential contracts stay in approved internal systems.
- No production connection, write-back, procurement commitment or expenditure is authorized by this plan.

## 3. Work breakdown and exit criteria

### Phase 0 — Management mobilization
**Entry:** Management Pusat agrees to initiate the assessment.  
**Activities:** appoint Executive Sponsor, PMO Lead and functional representatives; approve TOR; confirm decision authority; nominate internal records repository; approve meeting schedule.  
**Outputs:** appointment references, approved TOR, confirmed participant list, approved meeting date and records location.  
**Exit:** roles and authority confirmed in writing.  
**Current status:** Pending Management Pusat decision.

### Phase 1 — System discovery and inventory
**Activities:** identify project applications, vendors, deployment model, environments, system owner, source-of-truth per domain, integrations, exports and data classifications.  
**Outputs:** completed system inventory, system context diagram, architecture references, interface catalogue.  
**Exit:** every in-scope data domain has an identified authoritative source or an explicit unresolved gap. System owner validates the inventory.  
**Current status:** Not started — source system not yet confirmed.

### Phase 2 — Data ownership and process walkthrough
**Activities:** map project lifecycle, roles, handoffs, approvals, master data stewardship, change control, reporting and escalation.  
**Outputs:** approved data owner register, validated RACI, process map, approval matrix.  
**Exit:** accountable owner, steward, custodian and approver roles confirmed by Management Pusat / authorized functional leadership.  
**Current status:** Pending PIC and owner appointments.

### Phase 3 — Data dictionary, field mapping and ICOR methodology
**Activities:** inspect approved schemas and sanitized samples; define unique IDs, project/WBS hierarchy, reporting periods, currencies, units, price basis, capital formation and output measurement; define validation and reconciliation rules.  
**Outputs:** data dictionary, field mapping register, quality rules, lineage requirements, ICOR methodology decision note.  
**Exit:** PMO and Finance approve definitions; relevant SCM and Operations owners approve their source fields and evidence.  
**Current status:** Not started — source evidence unavailable.

### Phase 4 — Security, privacy and sandbox readiness
**Activities:** classify data; confirm legal basis and authorization; review least privilege, identity, network, secret manager, logging, retention, backup, incident response and test environment; confirm data minimization.  
**Outputs:** security/privacy assessment, approved access request, sandbox design, test data handling plan.  
**Exit:** written approval from competent IT Security / Privacy authority and system owner for a bounded non-production test.  
**Current status:** Not started — no access authorized.

### Phase 5 — Controlled testing and UAT
**Activities:** execute schema, completeness, duplicate, referential integrity, period consistency, reconciliation, access-control, exception and audit-trail tests using approved synthetic or authorized sandbox data.  
**Outputs:** test cases, results, defect log, reconciliation evidence, UAT sign-off, rollback and monitoring plan.  
**Exit:** critical defects closed; accountable owners approve results; UAT scope explicitly accepted.  
**Current status:** Not started — dependent on Phases 1–4.

### Phase 6 — Management readiness decision
**Activities:** consolidate findings, residual risks, open actions, security acceptance, methodology approval, UAT results and operational support readiness.  
**Outputs:** signed decision record, go/no-go rationale, conditions, named operational owners and review date.  
**Exit:** competent authority records one explicit status: HOLD, READY FOR SYNTHETIC SANDBOX, READY FOR UAT, or PRODUCTION APPROVED.  
**Current status:** Not started.

## 4. Gate control matrix
| Gate | Minimum evidence | Decision authority | Failure outcome |
|---|---|---|---|
| G0 Mobilization | Appointments, TOR, scope and meeting approval | Management Pusat | HOLD — MOBILIZATION |
| G1 Inventory | System catalogue, owner confirmation, source-of-truth map | System Owner + PMO | HOLD — INVENTORY |
| G2 Ownership | Approved owner/steward and RACI register | Management Pusat / functional authority | HOLD — OWNERSHIP |
| G3 Mapping & method | Data dictionary, field mapping, methodology sign-off | PMO + Finance + domain owners | HOLD — MAPPING |
| G4 Security | Written access authorization, classification, sandbox approval | IT Security + System Owner | HOLD — SECURITY |
| G5 UAT | Passed test evidence, defect closure, UAT acceptance | Business owner + IT + Security | HOLD — TESTING |
| G6 Production | Separate production authorization, support, monitoring, rollback, audit | Competent management authority | NO-GO / HOLD |

## 5. Core controls for ICOR measurement
1. Define the economic and project boundary before calculating ratios.
2. Distinguish capital formation from cash expenditure, commitments, expense and asset capitalization; document the chosen numerator basis.
3. Define output / incremental output independently. Project progress percentage, earned value, budget burn and milestone completion are not automatically output (ΔY).
4. Align period, organizational/project scope, currency, measurement unit and price basis across numerator and denominator.
5. Preserve source references, calculation version, assumptions, approver and audit lineage.
6. Keep ICOR separate from NPV, IRR, DSCR, payback and project cost variance; these are different analytical measures.

## 6. Escalation and change control
- Critical security, privacy, data-integrity or unauthorized-access issue: stop the affected activity and escalate immediately to the appointed sponsor and competent security authority.
- Missing source owner or conflicting source-of-truth: record a blocker; do not extract or reconcile by assumption.
- Change in scope, data domains, interfaces or access level: submit a documented change request and obtain approval before execution.
- Missed milestone or unresolved critical dependency: record an issue, impact, accountable owner and revised decision date.

## 7. Reporting cadence
The appointed PMO Lead proposes a reporting cadence after appointment. Every update must state: reporting date, phase, status, completed evidence, open actions, blockers, risks, decisions required, owner and next review date. No schedule is committed until Management Pusat approves it.

## 8. Current baseline status
| Item | Baseline |
|---|---|
| Assessment mandate | Defined in draft execution pack |
| PIC appointments | Pending Management Pusat |
| Schedule | Pending PIC appointment and approval |
| Source application | TBD / Not Verified |
| Data owners | TBD / Not Appointed |
| Production access | Not authorized |
| Data extraction | Not authorized |
| UAT / go-live | Not started |

**Control statement:** This plan is a management execution framework. It does not represent that interviews, system inspections, approvals, meetings, testing or integration have already occurred.