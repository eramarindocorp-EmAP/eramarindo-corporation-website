# Project Management System & Data Ownership Assessment

**Purpose:** Establish verified source-system facts and accountable data ownership for the ICOR Trinity pilot.  
**Domain:** Project Management  
**Source system:** Not yet identified  
**Environment:** Discovery only — no system access requested or granted by this document.

## Instructions
1. Complete one response per system/application. If multiple systems support one process, list each separately.
2. Use `TBD` where a fact is unknown. Do not guess or infer.
3. Identify roles first; record actual names only in the company's approved internal register, not in a public repository.
4. Do not include passwords, API keys, tokens, private keys, personal data, bank details, confidential contracts or restricted documents.
5. Attach evidence references (document title, controlled repository reference, owner, version/date). Do not upload confidential evidence to this public website.
6. Obtain sign-off from the accountable owner and relevant control functions before progressing.

## A. Application and system profile
- Official application/system name:
- Vendor / product and version (if applicable):
- Business purpose and processes supported:
- Is this the authoritative system of record for project master data? Explain.
- Deployment: SaaS / cloud / on-premises / hybrid / other / TBD:
- Environment(s): production / test / development / sandbox / TBD:
- Technical system owner role:
- Business product owner role:
- Support / service desk function:
- Data classification and retention requirements:
- Evidence reference and verification date:

## B. Project master and WBS
- Where is the canonical Project ID created and governed?
- Is Project ID unique across portfolio, subsidiaries and reporting periods?
- What are the portfolio, program, project and WBS hierarchy rules?
- Who can create, amend, close or archive a project?
- How are duplicate IDs, cancelled projects and reactivated projects handled?
- Is there a data dictionary and approved master-data standard?

## C. Schedule, baseline and progress
- Which application is authoritative for schedule and milestones?
- Who approves the original baseline and each baseline revision?
- What progress measurement method is used (physical quantities, milestones, earned value, other)?
- What is the reporting cut-off, time zone and period convention?
- How are delays, scope changes, claims and approved variations recorded?
- What evidence supports reported progress and milestone completion?

## D. Cost, budget and capital data
- Which system is authoritative for approved budget, commitments, actual cost and forecast?
- How are budget, purchase commitments, invoices, cash payments and capitalized assets distinguished?
- What accounting policy defines capital expenditure / capital formation for this pilot?
- Which Finance owner reconciles project cost to the general ledger?
- What currency, unit, exchange-rate policy and reporting period are used?
- Is data available at project, WBS, cost code and transaction aggregate level?
- What data can be shared in a non-production environment?

## E. Output and benefit measurement
- What is the defined project output or capacity measure?
- Is output measured in physical units, service units, revenue or value added?
- Who owns and independently verifies the output measure?
- What is the source evidence, baseline, measurement period and unit?
- If monetary output is used, how are current/constant prices and base year established?
- How is attribution handled where multiple projects contribute to one output?
- Has the ICOR methodology authority approved using this output as ΔY?

## F. Interfaces and technical integration
- Available interface: documented API / database view / controlled file export / event / other / none / TBD:
- Is a non-production endpoint available?
- Can read-only, least-privilege access be granted?
- Authentication method and identity owner (do not provide credentials):
- Rate limits, pagination, batch windows and data freshness:
- Network restrictions, IP allowlisting and TLS requirements:
- API specification / data dictionary / sample schema reference:
- Integration support owner and escalation path:

## G. Data governance and security
- Accountable data owner for each entity:
- Data steward / custodian:
- System owner and security approver:
- Data classification, purpose and permitted use:
- Personal or commercially sensitive fields present?
- Retention, deletion, backup and recovery policy:
- Audit log availability and retention:
- Segregation of duties and approval workflow:
- Data sharing / processing authorization reference:

## H. Pilot selection and acceptance
- Proposed pilot project / portfolio (use non-sensitive internal identifier):
- Why is it representative and suitable?
- Are the data complete for at least one approved reporting period?
- Can Finance reconcile capital data and Operations validate output?
- Are scope, period, currency, unit and price basis comparable?
- Known gaps, risks and remediation owner:
- PMO acceptance:
- Finance acceptance:
- SCM acceptance (if procurement data included):
- Operations / Asset acceptance (if output data included):
- IT Security acceptance:
- ICOR methodology approval:

## Required evidence pack
- System catalogue entry and named accountable role.
- Data dictionary and source-of-truth statement.
- Approved Project ID / WBS standard.
- Baseline and progress methodology.
- Finance cost classification and reconciliation statement.
- Output definition, measurement unit and evidence method.
- API/interface documentation or approved export specification.
- Data classification and retention policy.
- Written non-production access authorization.
- Signed field mapping and UAT evidence.

## Decision outcomes
- **HOLD — INVENTORY:** system or owner not yet verified.
- **HOLD — OWNERSHIP:** data owner / approver not appointed.
- **HOLD — MAPPING:** definition, source or measurement basis incomplete.
- **HOLD — SECURITY:** access or data protection controls incomplete.
- **READY FOR SANDBOX:** all discovery evidence approved; non-production read-only access authorized.
- **READY FOR UAT:** mapping, tests and owner reconciliations passed.
- **PRODUCTION APPROVED:** separate formal go-live approval exists.

**No production integration is authorized by completing this questionnaire.**
