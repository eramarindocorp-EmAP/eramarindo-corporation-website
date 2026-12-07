# ICOR Pilot Sandbox — Eramarindo Corporation

**Environment:** NON-PRODUCTION  
**Data policy:** SYNTHETIC ONLY  
**Live integrations:** NONE

## Purpose
Demonstrate the ICOR observation workflow, basic validation and dashboard presentation before any connection to company source systems is authorized.

## Files
- `index.html` — interactive browser-based demo.
- `sample-observations.csv` — synthetic observations.
- `validation-rules.json` — draft validation policy.

## Method
`ICOR = ΔK / ΔY`, where ΔK is incremental capital formation and ΔY is incremental output. Currency, unit, period, scope and price basis must be consistent. A non-positive ΔY is quarantined from standard ICOR calculation.

Project NPV, IRR, DSCR and payback remain separate cash-flow metrics.

## Important
All values are fabricated solely for software testing. They are not company actuals, national statistics, investment forecasts or approved benchmarks. Do not load personal or confidential data into this public static demo.

## Production activation prerequisites
1. Approved source-system inventory and named system/data owners.
2. Written authorization and least-privilege non-production access.
3. Approved field mapping, period definitions, units and price methodology.
4. Secure secret manager and controlled backend/API runtime.
5. Data-quality, security, reconciliation and UAT evidence.
6. Formal production go-live approval.

Never commit passwords, tokens, API keys, private keys or database credentials.
