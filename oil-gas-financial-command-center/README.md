# Oil & Gas Trinity Financial Command Center

Interactive static planning prototype for Eramarindo Corporation's Oil & Gas value chain.

## Features
- Executive portfolio view for Upstream, Midstream and Downstream.
- Editable project finance screening model: NPV, unlevered project IRR, simplified minimum DSCR, equity/debt split, simple payback and annual cash-flow schedule.
- Scenario presets (illustrative base, upside and downside).
- Searchable 18-department financial control matrix.
- CSV export for the department matrix.
- Governance gates, risk register and Trinity integration blueprint.
- QR links to public section anchors on this page.

## Data and model limitations
All initial values are illustrative demonstration inputs. They are not approved budgets, quotations, project forecasts, secured financing, proven reserves, live operating data or commitments by Eramarindo Corporation. The model is a simplified pre-tax screening tool:
- NPV and IRR use unlevered project cash flows (revenue less OPEX and sustaining CAPEX) and initial CAPEX.
- Debt service uses straight-line principal and interest on opening debt balance.
- DSCR uses simplified pre-tax CFADS (revenue less OPEX and sustaining CAPEX).
- Tax, working capital, inflation, ramp-up, abandonment, hedging, fiscal terms, reserve profiles and detailed debt sculpting are not modeled.
- The tax input is displayed for future model development but is not applied to cash flows.
- No investment recommendation or FID conclusion should be made from this prototype.

## Trinity production integration
The static page is not connected to ERP, SCADA, bank accounts, market feeds, document management or identity services. Production deployment requires backend APIs, approved source systems, SSO/MFA, role-based access, segregation of duties, audit logs, data validation, cybersecurity review and tested disaster recovery.

## Governance
Every investment must pass opportunity screening, feasibility, finance readiness, HSE/legal/ESG review and formal investment committee/board approval. Human authorization remains mandatory.

## Deployment path
The page is intended for GitHub Pages at:
`/eramarindo-corporation-website/oil-gas-financial-command-center/`
