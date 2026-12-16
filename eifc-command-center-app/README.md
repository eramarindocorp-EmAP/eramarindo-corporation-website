# EIFC Executive Command Center

Private institutional readiness workspace scaffold for Eramarindo Corporation.

## Modules
- Executive overview and stage-gate control
- Regulatory and legal intelligence
- Risk and compliance oversight
- Board governance and action tracking
- Capital and liquidity control
- Project portfolio and investment gates
- Institutional workstreams
- Executive reporting and assurance

## Security model
- Auth.js with Google OIDC.
- Exact-email allowlist by default; optional Google Workspace domain allowlist requires Google's verified hosted-domain claim.
- Server-side role assignment from `EIFC_RBAC_JSON`.
- Server-side protected workspace layout; no browser-only access checks.
- No registration, no credentials in source control, no client-side secrets.
- Build scaffold includes no live financial, investor, client, regulatory-feed or project data.
- All data sources remain disconnected until the relevant owners approve access, classification, retention and evidence rules.

## Recommended runtime: Firebase App Hosting

The repository includes `apphosting.yaml` and `FIREBASE-APP-HOSTING-SETUP.md` for a Google Cloud-backed Next.js runtime, with GitHub as the source of truth. The target root directory is `eifc-command-center-app`; the recommended nearby region is `asia-southeast1` (Singapore). Firebase App Hosting requires the Blaze pay-as-you-go plan. Billing, a Firebase backend and OAuth secrets have not been enabled or created. Do not proceed without the budget owner's approval.

## Important hosting boundary
The parent Eramarindo corporate website is GitHub Pages, a static hosting service. It cannot execute the Auth.js server or protect confidential data by itself. This application is therefore a separate Next.js server application in this GitHub repository. It must be deployed to an approved Node.js/serverless runtime before sign-in is enabled. Do not place this application under the public GitHub Pages URL and do not load real data through a static JSON file.

## Environment setup
1. Copy `.env.example` to a private environment file in the deployment runtime.
2. Generate `AUTH_SECRET` using `npx auth secret`.
3. Register the Google OAuth client and set the exact callback URL:
   `https://YOUR-PRIVATE-DASHBOARD-HOST/api/auth/callback/google`.
4. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `AUTH_URL`.
5. Configure `EIFC_ALLOWED_EMAILS` with explicitly approved email identities.
6. Configure `EIFC_RBAC_JSON` with server-side email-to-role assignments.
7. Optionally configure `EIFC_ALLOWED_DOMAINS` only after the verified Google Workspace domain is confirmed. Do not add `gmail.com`.
8. Set `AUTH_TRUST_HOST=true` only behind the selected trusted runtime/reverse proxy.
9. Run `npm install`, `npm run typecheck`, `npm run build`.

## Production gate
No deployment, login, live data integration or production security claim is authorised by this source scaffold. Production requires a hosting/runtime decision, verified Workspace identity policy, secret configuration, security testing, data-controller approval and a formal go-live decision.
