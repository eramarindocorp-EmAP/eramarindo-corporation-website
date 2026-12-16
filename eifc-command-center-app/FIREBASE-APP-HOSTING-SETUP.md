# EIFC Executive Command Center — Firebase App Hosting Setup

## Purpose
Run the EIFC Next.js server application on Firebase App Hosting while retaining GitHub as the source-of-truth repository and CI/CD history. The public Eramarindo corporate website remains on GitHub Pages. The private dashboard must never be exported as a static site or placed under the public website path.

## Deployment target
- Provider: Firebase App Hosting (Google Cloud Run-backed).
- Backend name: `eifc-executive-command-center`.
- Git repository: `eramarindocorp-EmAP/eramarindo-corporation-website`.
- Live branch: `main`.
- Root directory: `eifc-command-center-app`.
- Recommended primary region: `asia-southeast1` (Singapore), subject to Eramarindo's data-residency and legal approval.
- Runtime configuration: `apphosting.yaml`.
- Automatic rollouts: enable only after the initial secrets and OAuth setup is reviewed.

Firebase App Hosting supports Next.js and connects to GitHub for rollouts on commits to the configured live branch. App Hosting requires the Firebase/Google Cloud Blaze pay-as-you-go billing plan. Do not enable billing until the budget owner approves it. Configure billing alerts and a cost cap/usage monitoring before deploying.

## Create the backend
In the Firebase console, select the approved Eramarindo Google Cloud/Firebase project. Open **Hosting & Serverless → App Hosting → Create backend** and use the deployment target above. Connect the existing GitHub repository and set its root directory to `eifc-command-center-app`. Do not create a public GitHub Pages route for this application.

If the Firebase connector is available, it can be used to inspect the selected project and perform the setup. Otherwise, follow the Firebase console flow. No Firebase project or backend has been created by this repository change.

## Required server-side environment and secrets
Use Google Cloud Secret Manager / Firebase App Hosting Secrets. Never place values in this repository, GitHub Actions logs, client bundles or browser local storage.

| Key | Storage | Purpose |
|---|---|---|
| `AUTH_SECRET` | Secret Manager | Auth.js signing/encryption secret, random and unique, minimum 32 characters |
| `AUTH_GOOGLE_SECRET` | Secret Manager | Google OAuth client secret |
| `EIFC_ALLOWED_EMAILS` | Secret Manager | Exact authorised account allowlist |
| `EIFC_ALLOWED_DOMAINS` | Optional Secret Manager | Verified Workspace domain allowlist only |
| `EIFC_RBAC_JSON` | Secret Manager | Email-to-role mapping |
| `AUTH_GOOGLE_ID` | Server environment variable | Google OAuth client ID |
| `AUTH_URL` | Server environment variable | Exact final App Hosting HTTPS origin once assigned |
| `AUTH_TRUST_HOST` | Set by `apphosting.yaml` | Trust App Hosting's forwarded host headers |

The application will fail closed when required credentials, an authorised email or a valid server-side role mapping are missing. No example user in `.env.example` is an approved operator.

## Google Workspace OAuth setup
1. Confirm the legal Workspace tenant/domain and the authorised Workspace administrator.
2. In the approved Google Cloud project, configure the OAuth consent screen as **Internal** when the organisation's Workspace policy permits it.
3. Create an OAuth 2.0 Web application client.
4. Add the exact HTTPS origin and redirect URI after Firebase App Hosting assigns the backend hostname:
   - Origin: `https://YOUR_BACKEND_HOST`
   - Redirect URI: `https://YOUR_BACKEND_HOST/api/auth/callback/google`
5. Store the client secret in Secret Manager and the client ID in the server environment.
6. Use the exact account allowlist first. Do not grant access to all addresses at a domain until the Workspace domain is verified and approved.
7. Test login, logout, unapproved account rejection, role denial and session expiration before connecting any business data.

Do not assume a consumer Gmail account is a Google Workspace domain. The organisation's actual verified domain must be supplied/confirmed by the Workspace administrator.

## Initial deployment verification
After deployment, use a test account only:
- `/login` renders without disclosing secret configuration.
- An account outside the allowlist is denied.
- An allowlisted account without a valid role is denied.
- A valid role can only open modules in its server-side permission map.
- `/api/system/health` requires authentication and returns no-store headers.
- No financial, investor, client or project data sources are connected.
- `robots.txt` disallows indexing.

## Financial/data safeguards
- Set a Cloud Billing budget alert before App Hosting is enabled.
- Keep Company cash, sponsor funds, third-party commitments, restricted cash, client AUM and project-SPV capital in separate data domains and ledgers.
- Do not connect data until each source owner, lawful purpose, classification, role matrix, retention period, maker-checker workflow, audit logging, backup and incident-response process is approved.
- Do not publish a production URL as proof of institutional approval or PFII designation.

## Current state
This repository contains the application, Firebase App Hosting configuration and these instructions. The Firebase backend, billing plan, Google OAuth credentials, domain, Secret Manager values and live data sources have NOT been configured by this change.
