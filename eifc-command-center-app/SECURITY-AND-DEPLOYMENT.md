# EIFC Command Center — Security and Deployment Gate

## 1. Why this is separate from GitHub Pages

The Vercel account inspection found only a Hobby team. Vercel's current Terms restrict that plan to personal/non-commercial use, so it is not an approved runtime for this corporate application. The selected preparation path is Firebase App Hosting, but it requires a Blaze pay-as-you-go billing project and remains unprovisioned until billing and administrator approvals are complete. See `FIREBASE-APP-HOSTING-SETUP.md`.


GitHub Pages serves static website assets. A static page can be publicly fetched even when its UI hides content behind a JavaScript login prompt. Therefore, browser-only password prompts, localStorage flags, unverified Google tokens and hidden URLs are not acceptable access controls for EIFC information.

Auth.js requires a server-capable application runtime and private environment variables. The public Eramarindo website remains on GitHub Pages; the Command Center is a separate server application whose source is version-controlled here.

## 2. Identity and access
- Google OIDC through Auth.js.
- Sign-in requires Google's `email_verified === true`.
- Default allowlisting is exact email identities.
- Optional Workspace domain access requires both an approved email suffix and Google's `hd` hosted-domain claim.
- `gmail.com` is explicitly excluded from domain-wide access.
- Every allowed user must have a valid server-side role entry.
- Unknown users, absent role mappings and malformed configuration fail closed.
- The application uses an eight-hour JWT session lifetime as a starting policy. Security owner must approve final session duration, revocation and MFA enforcement.

## 3. Roles
`chairman`, `executive`, `finance`, `investment`, `legal`, `compliance`, `risk`, `operations`, `auditor`, `viewer`.

UI navigation is role-filtered, but this is not the security boundary. All future server actions, API routes, database queries, reports and exports must also enforce the same role permission on the server.

## 4. Secrets
Never commit `.env`, OAuth secrets, database credentials, private keys, tokens, investor/client information or operational cash/portfolio data. Use the approved runtime's encrypted environment-variable store. Keep separate OAuth credentials for non-production and production.

Required values:
- `AUTH_SECRET`: unique random secret, minimum 32 characters.
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`.
- `AUTH_URL`, `AUTH_TRUST_HOST` according to trusted runtime.
- `EIFC_ALLOWED_EMAILS` and/or `EIFC_ALLOWED_DOMAINS`.
- `EIFC_RBAC_JSON` for server-side role mapping.

## 5. Data controls before connecting sources
Before any finance, investor, project, legal or risk source is connected, approve:
- Data owner and lawful purpose.
- Classification and authorised role matrix.
- Source of truth and data reconciliation.
- Retention, deletion, export and audit-log rules.
- Encryption at rest and in transit.
- Backup, disaster recovery and incident response.
- Maker-checker for approvals and changes.
- Independent security testing and access recertification.

Client AUM must remain separate from corporate revenue/cash, sponsor funding and project-SPV capital. Do not aggregate these categories.

## 6. Go-live conditions
1. Approved private runtime with HTTPS and deployment protection.
2. Verified Google Workspace tenant/domain and Google OAuth consent/configuration.
3. Environment secrets configured outside Git.
4. Approved user allowlist and role matrix.
5. Server-side authorisation test for every page and API.
6. Security review, dependency scan, penetration test and incident runbook.
7. Data-source agreements and ownership approval.
8. Board/management go-live sign-off.

Until all gates pass, the app is a development scaffold with disconnected data sources. It must not be described as a production-secure portal.
