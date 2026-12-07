# REE Backend Foundation — v0.1
**Status:** engineering scaffold; not deployed or production-approved.

This service is separate from the public GitHub Pages site. GitHub Pages remains a public presentation layer and must not contain private project, assay, land, financial or personal data.

## Stack
- FastAPI REST API
- PostgreSQL 16
- OIDC/JWT bearer authentication (issuer, audience and JWKS configured by environment)
- Role-based authorization with deny-by-default permissions
- Append-only audit-event table
- Docker Compose for local development

## Local setup
1. Copy `.env.example` to `.env`.
2. Set `POSTGRES_PASSWORD`, OIDC issuer, audience and JWKS URL from the approved identity provider.
3. Run `docker compose up --build`.
4. API docs are available at `http://127.0.0.1:8000/docs`.

## Production gate
Before production: choose hosting/data residency; private network and TLS; enterprise SSO + MFA; managed secrets; database encryption and point-in-time recovery; object storage with malware scanning; API gateway/WAF and rate limiting; monitoring/alerting; retention and privacy review; threat model; penetration test; disaster-recovery test; UAT and formal sign-off.

The default identity values intentionally use `.invalid`. Authentication will not work until valid OIDC settings and a compatible JWKS endpoint are configured. The role claim mapping is illustrative and must be approved by corporate identity governance. Do not commit secrets or confidential records.
