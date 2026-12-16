# EIFC Executive Command Center

Institutional-readiness workspace scaffold for Eramarindo Corporation.

## Modules
- Executive overview and stage-gate control
- Regulatory and legal intelligence
- Risk and compliance oversight
- Board governance and action tracking
- Capital and liquidity control
- Project portfolio and investment gates
- Institutional workstreams
- Executive reporting and assurance

## GitHub-only operating standard

GitHub is the only approved platform for this project:
- Repository and source of truth: this GitHub repository.
- Version control and change approval: branches and pull requests.
- Build, type checking and validation: GitHub Actions.
- Static public presentation, when approved: GitHub Pages.
- Documentation, issue tracking and release history: GitHub.

No Firebase, Vercel, Supabase, Render, Railway or other external application-hosting service is part of this architecture.

## Important technical boundary

The current application uses Next.js server features and Auth.js. GitHub Pages is static hosting: it serves HTML, CSS, JavaScript and other generated static assets, but does not run the Auth.js server, API routes, server actions or private environment variables.

Therefore:
- GitHub Actions may validate and build the application source.
- The current server application must not be represented as a live private portal on GitHub Pages.
- A browser-only password screen, localStorage flag, hidden URL or client-side role check is not secure access control.
- Do not place OAuth secrets, private keys, confidential financial data, client/AUM records or restricted operational records in a public Pages artifact.
- A GitHub Pages edition may only be a public, read-only presentation with non-confidential content and clearly disconnected sample data.
- The authenticated server workspace remains a development scaffold until an approved GitHub-native hosting capability can execute its server-side components. No external runtime is to be substituted without an explicit change in direction.

## Security model in source

The development scaffold retains:
- Auth.js with Google OIDC.
- Exact-email allowlist by default.
- Optional Google Workspace domain allowlist only with a verified hosted-domain claim.
- Server-side role assignment from `EIFC_RBAC_JSON`.
- Server-side permission checks in the workspace.
- No registration and no credentials in source control.
- No live finance, investor, client, regulatory-feed or project data.

These controls only become effective when the server application is run in a server-capable environment. They do not make a static GitHub Pages deployment private.

## Local development and GitHub Actions

1. Install dependencies with `npm ci`.
2. Run `npm run typecheck`.
3. Run `npm run build`.
4. Submit changes through a branch and pull request.
5. Require the EIFC application CI checks to pass before merging.

Keep `.env` files and all credentials outside Git. Do not paste secrets into issues, pull requests, commit messages or Actions logs.

## Production gate

The current state is a source-controlled development scaffold. No production portal, authenticated production login, live data integration or production-security claim is authorised by this repository alone. Public GitHub Pages publication is limited to an approved non-confidential static presentation.