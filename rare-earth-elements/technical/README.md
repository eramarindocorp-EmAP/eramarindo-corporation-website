# REE Technical Implementation Pack

**Owner:** Eramarindo Corporation  
**Version:** 1.0-draft  
**Status:** Design artifacts — not a deployed production service.

## Included
- `openapi.yaml`: draft REST contract for projects, evidence, risks and stage-gate decisions.
- `data-dictionary.json`: logical entities, fields, validation rules, units and role model.
- `risk-register.csv`: starter risk register; likelihood/impact scores and owners must be assessed by accountable project personnel.

## Required before production
1. Approve system architecture, hosting, data residency and threat model.
2. Select and configure managed database, object storage and backup.
3. Implement SSO/MFA, RBAC, least privilege and separation of duties.
4. Implement append-only audit events and file integrity hashes.
5. Add API validation, rate limiting, secrets management and monitoring.
6. Complete security testing, privacy/legal review, disaster recovery test and UAT.
7. Assign data owners, evidence verifiers, approvers and operational support.

## Important limitations
The API server URL in the OpenAPI file is intentionally a placeholder. No live API, authentication service, market-data feed, geological GIS integration or centralized evidence storage is deployed by publishing these files to GitHub Pages. Do not place confidential or personal data in public repository content.
