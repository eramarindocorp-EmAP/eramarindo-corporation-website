# Trinity Energy Command Center

Public dashboard and technical implementation blueprint for the Eramarindo Indonesia 1 Million BOPD Acceleration Masterplan.

## Public route
/indonesia-1-million-bopd/command-center/

## Important status
This is a public portfolio-control reader and planning-mode interface. It is not an operating SCADA dashboard. No live operator production feed, authenticated private API, investor feed, finance platform or user-level RBAC is connected.

## Existing data linkage
The 38-slot opportunity register is sourced from:
../data/portfolio.json

Each slot is a planning allocation. Asset identity, operator, reserves, production, commerciality and project finance have not been verified in this public register.

## Technical blueprint
- openapi.yaml — draft API contract.
- schema.sql — logical PostgreSQL schema.
- RBAC.md — identity, roles and separation of duties.
- INTEGRATION.md — source onboarding and activation gates.
- .env.example — environment variable names only; no credentials.

## Platform boundary
GitHub Pages is the public reader only. A private authenticated backend, database, secret store and authorised source integration are separate future deployment work packages. Do not place API secrets in static site files or public repository content.
