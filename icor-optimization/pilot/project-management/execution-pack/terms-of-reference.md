# TERMS OF REFERENCE (TOR)
## ICOR Trinity — Project Management System & Data Ownership Assessment

**Document status:** Draft for management review  
**Document owner:** PMO / ICOR Pilot Coordinator (to be appointed)  
**Approval authority:** Management (to be designated)  
**Version:** 1.0  
**Effective date:** Upon formal approval

## 1. Background
Eramarindo Corporation has established Project Management as the first pilot domain for preparing governed data inputs to the ICOR Trinity framework. The source application, system owner, accountable data owners, and integration interfaces have not yet been confirmed. This assessment is therefore a discovery and governance exercise; it is not authorization to connect systems or process production data.

## 2. Purpose
Establish an evidence-based baseline of project systems, data domains, accountability, data definitions, integration options, security requirements, and readiness gaps before any technical connection is considered.

## 3. Objectives
1. Identify every relevant project-management application and authoritative source for each data domain.
2. Confirm system owners, accountable data owners, stewards, approvers, and escalation routes.
3. Review project master, WBS, schedule, progress, budget, commitments, actual cost, physical output, and evidence records.
4. Agree the candidate field mapping, unique identifiers, reporting periods, units, currency, and price basis.
5. Assess privacy, confidentiality, cybersecurity, retention, auditability, and access requirements.
6. Produce a documented readiness decision with owners and due dates for all gaps.

## 4. Scope
**In scope:** application inventory; architecture and environment; source-of-truth decisions; data dictionary; data ownership; role-based access; interface options; sample non-sensitive or synthetic records; ICOR methodology suitability; validation and reconciliation controls; pilot acceptance criteria.

**Out of scope:** production integration; write-back; payment or transaction initiation; unrestricted employee personal data; disclosure of confidential contracts or vendor records; production credentials; public release of internal records; approval of capital expenditure or project business cases.

## 5. Participants and roles
- Executive sponsor / management representative — to be appointed.
- PMO lead / assessment coordinator — to be appointed.
- Project Managers / Project Controls — provide project process and evidence.
- Finance Controller — validates capital, cost, currency, accounting period, and reconciliation.
- SCM / Procurement representative — validates commitments and procurement references.
- Operations / Asset representative — validates physical output and asset evidence.
- IT System Owner / Integration Lead — confirms architecture, interfaces, environments, and technical constraints.
- IT Security / Privacy — reviews access, classification, security and privacy controls.
- Data Governance — confirms definitions, stewardship, quality and lineage.
- Internal Audit / Risk observer — reviews control design and evidence sufficiency, as assigned.

All PIC appointments, including Executive Sponsor and PMO Lead, are determined by Management Pusat. Names and appointment references must be recorded only after formal confirmation from Management Pusat.

## 6. Method
1. Issue the assessment questionnaire and inventory templates through an approved internal channel.
2. Conduct structured interviews and walkthroughs with system and data owners.
3. Inspect approved architecture diagrams, data dictionaries, sample schemas, process maps and control evidence.
4. Record each assertion with evidence reference, owner, review date and confidence/status.
5. Classify gaps as critical, high, medium or low; assign accountable owner and target date.
6. Review candidate field mapping and ICOR measurement definitions with PMO and Finance.
7. Conduct security and privacy review before any sandbox data exchange.
8. Hold a decision meeting and issue a signed assessment outcome.

## 7. Deliverables
- Completed system inventory register.
- Approved data owner and steward register.
- Current-state system context and data-flow diagram.
- Data dictionary and candidate field-mapping register.
- Security, privacy, access and retention assessment.
- Data-quality and reconciliation control matrix.
- Gap register with owner, severity, due date and evidence of closure.
- Formal decision record: HOLD or a specifically scoped readiness status.

## 8. Decision gates
- **HOLD — INVENTORY:** source systems or authoritative records are not verified.
- **HOLD — OWNERSHIP:** accountable owners or approvers are not appointed.
- **HOLD — MAPPING:** definitions, identifiers, units, periods or methodology are unresolved.
- **HOLD — SECURITY:** written authorization, approved environment or access controls are absent.
- **READY FOR SYNTHETIC SANDBOX:** synthetic data and test environment approved; no production data.
- **READY FOR UAT:** mapping, controls, test evidence and security review approved for a bounded UAT.
- **PRODUCTION APPROVED:** separate explicit production authorization, UAT acceptance, monitoring, rollback and audit requirements completed.

A status at one gate does not automatically authorize the next gate.

## 9. Security and records management
No password, token, private key, personal identifier, bank detail, confidential contract, or restricted project record may be placed in public GitHub, public website content, or chat. Use an organization-approved internal repository and secret manager. Public pages may contain only approved, non-sensitive guidance and synthetic examples. Access must be least-privilege and read-only by default.

## 10. Acceptance criteria
The assessment is complete when the required registers are populated with evidence references, accountable roles are confirmed, unresolved gaps are assigned, ICOR measurement definitions are reviewed by Finance and PMO, security/privacy review is documented, and management signs the decision record.

## 11. Approval
| Role | Name | Decision | Date | Signature / reference |
|---|---|---|---|---|
| Executive Sponsor | TBD | Pending | TBD | TBD |
| PMO Lead | TBD | Pending | TBD | TBD |
| Finance Controller | TBD | Pending | TBD | TBD |
| IT / Security Authority | TBD | Pending | TBD | TBD |

**This TOR is a draft framework. It becomes operational only after internal appointment and approval.**