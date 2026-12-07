# REE Backend Foundation — v0.2
**Status:** hardened development scaffold; not deployed or production-approved.

## Included
- FastAPI REST API and PostgreSQL schema
- OIDC/JWT verification through cached JWKS signing keys (RS256, issuer, audience, exp/iat/sub checks)
- Deny-by-default role/permission mapping
- Strict typed request validation and allowlisted evidence categories
- Project, evidence, risk and audit read endpoints
- Append-only audit-event database trigger
- Security response headers; API documentation disabled in production mode
- Docker Compose local environment and GitHub Actions test workflow

## Local development
1. Copy `.env.example` to `.env`.
2. Set a unique local `POSTGRES_PASSWORD`, plus valid approved OIDC issuer, audience and JWKS URL.
3. Install `requirements-dev.txt` in a Python 3.12 virtual environment.
4. Run `docker compose up --build`.
5. Run `pytest` from this directory.
6. API docs are available at `http://127.0.0.1:8000/docs` only outside production mode.

## Required before production
Select approved hosting and data residency; configure private networking, TLS, enterprise SSO/MFA, secrets management, API gateway/WAF, rate limiting, managed database encryption, backups/PITR, monitoring, incident response, data retention, privacy controls, threat model, penetration testing, restore test, UAT and formal sign-off.

Default OIDC values intentionally use `.invalid`; authentication cannot succeed until valid identity-provider configuration is supplied. Role claim mapping is illustrative and requires corporate approval. No secrets or confidential project data belong in this repository. This scaffold is not a substitute for an independent security assessment.
