# REE Backend Foundation — v0.3
**Status:** Development scaffold with project membership enforcement; not deployed or production-approved.

## Included
- FastAPI REST API and PostgreSQL schema
- OIDC/JWT verification through cached JWKS signing keys (RS256, issuer, audience, exp/iat/sub checks)
- Deny-by-default role/permission mapping
- Project membership authorization for project lists, evidence, risks and audit records
- Project creator is assigned as project owner; owners can grant/revoke project membership
- Strict typed request validation and allowlisted evidence categories
- Project, evidence, risk, membership and audit endpoints
- Append-only audit-event database trigger
- Local Docker Compose and GitHub Actions test workflow

## Local development
1. Copy `.env.example` to `.env`.
2. Set a unique local `POSTGRES_PASSWORD`, plus valid approved OIDC issuer, audience and JWKS URL.
3. Install `requirements-dev.txt` in a Python 3.12 virtual environment.
4. Run `docker compose up --build`.
5. Run `pytest` from this directory.
6. API docs are available at `http://127.0.0.1:8000/docs` only outside production mode.

## Authorization model
Endpoint permissions and project membership are both required. A role claim alone does not grant access to every project. Project creators become project owners. Only an active owner can grant or revoke membership. The initial membership model must be reviewed against Eramarindo's formal identity and delegation policy before real users are onboarded.

## Required before production
Configure approved hosting/data residency, TLS, enterprise SSO/MFA, secrets management, API gateway/WAF and rate limiting, managed database encryption, backups/PITR, monitoring, incident response, data retention, privacy controls, threat model, penetration testing, restore test, UAT and formal sign-off.

Default OIDC values intentionally use `.invalid`; authentication cannot succeed until valid identity-provider configuration is supplied. Role claim mapping is illustrative and requires corporate approval. No secrets or confidential project data belong in this repository. This scaffold is not a substitute for an independent security assessment.
