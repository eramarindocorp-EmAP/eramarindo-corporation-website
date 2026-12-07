# REE GitHub-First Operating Model

**Decision:** GitHub remains the sole approved platform for source control, engineering workflow, CI validation, and publication of static REE web content. No Vercel integration and no external cloud provisioning are authorized by this decision.

## Platform responsibilities

| Component | Approved responsibility | Boundary |
|---|---|---|
| GitHub repository | Source of truth for code, configuration templates, documentation, and reviewed changes | Never commit credentials, private keys, tokens, or confidential geological/commercial records |
| `main` branch | Official integrated code line | Changes should be reviewed and tested before merge |
| GitHub Actions | Automated compile, migration, and test validation | CI success is not production deployment approval |
| GitHub Pages | Public static REE website and dashboard | Static hosting only; does not run FastAPI, PostgreSQL, background workers, or private APIs |
| FastAPI + PostgreSQL source | Backend implementation maintained in the repository | Development foundation only until an execution environment is separately approved |

## Required change workflow

1. Create a focused feature or fix branch from the current `main`.
2. Make a narrowly scoped change; do not commit secrets or live customer/project data.
3. Run formatting, static checks, database migration validation, and automated tests through GitHub Actions.
4. Review the diff, security impact, migration impact, and data classification.
5. Merge only after required checks pass and an authorized reviewer approves.
6. Verify the resulting commit and GitHub Pages publication where relevant.
7. Record any remaining risks and operational limitations in the repository.

## Data and security rules

- Keep `.env` and all credentials out of Git; commit only sanitized `.env.example` templates.
- Use synthetic or anonymized data in development and public demonstrations.
- Do not upload confidential assay results, geological coordinates, land access records, contracts, financial records, personal data, or community-sensitive information to a public repository or GitHub Pages.
- Treat the Data Room browser storage as a local demonstration, not a secure corporate data room.
- Keep production identity, database, secrets, logs, backup, and incident-response controls outside the public static website.
- Do not represent a CI pass, repository merge, or Pages publication as a live backend deployment.

## Backend activation boundary

The FastAPI and PostgreSQL implementation remains a version-controlled development foundation. GitHub Pages cannot host the API process or database. Backend activation requires a separately approved runtime and database environment, data-residency decision, OIDC tenant and MFA policy, secret management, network/API gateway controls, database least-privilege roles, protected centralized logging, backup and restore validation, monitoring, penetration testing, UAT, RPO/RTO approval, and formal release authorization.

Until those gates are approved, the correct operating state is **GitHub-managed source + CI + static publication; backend not deployed**.

## Release checklist

- [ ] Change reviewed and approved
- [ ] GitHub Actions checks passed on the exact commit
- [ ] No secrets or confidential data included
- [ ] Database migrations reviewed (if applicable)
- [ ] Security and access-control impact reviewed
- [ ] GitHub Pages output verified (if static content changed)
- [ ] Release notes and known limitations updated
- [ ] Production deployment status stated accurately
