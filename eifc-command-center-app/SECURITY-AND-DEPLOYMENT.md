# EIFC Command Center — Security and GitHub-only Deployment Gate

## 1. Platform rule

GitHub is the sole approved platform for the EIFC Command Center project:
- GitHub repository: source of truth.
- Git branches and pull requests: controlled change process.
- GitHub Actions: dependency installation, type checks, build validation and CI evidence.
- GitHub Pages: optional publication of an approved static public edition only.
- GitHub Issues and repository documentation: work register and technical records.

Firebase, Vercel, Supabase, Render, Railway and any other external application-hosting platform are not authorised in this architecture.

## 2. GitHub Pages boundary

GitHub Pages is a static hosting service. It publishes generated assets and does not execute the server-side Auth.js application, Next.js API routes, server actions or protected server components.

A static page can be fetched by visitors even when its interface hides content behind a JavaScript login prompt. Consequently:
- No browser-only login, localStorage access flag, hidden route or client-side role check may protect EIFC information.
- No OAuth client secret, signing secret, private key or access token may be included in the site bundle.
- No confidential cash, capital, investor, client/AUM, legal, risk or project data may be included in a public artifact.
- A static GitHub Pages version, if published, must be explicitly public, read-only and limited to non-confidential material.
- The current Auth.js/Next.js server application is not a deployable private portal on GitHub Pages.

GitHub Actions can build and validate server application source code, but a successful build is not a running production service.

## 3. Identity and access in the server scaffold

The source scaffold retains:
- Google OIDC through Auth.js.
- Verified email requirement.
- Exact email allowlist as the default admission rule.
- Optional Workspace domain access only with a verified Google hosted-domain claim and an approved domain.
- Server-side role mapping.
- Fail-closed behaviour for unknown users, missing role assignments and malformed configuration.
- Eight-hour JWT session lifetime as an initial policy for review.

These protections require a server runtime. They must not be described as active or effective on a static GitHub Pages deployment.

## 4. Roles

`chairman`, `executive`, `finance`, `investment`, `legal`, `compliance`, `risk`, `operations`, `auditor`, `viewer`.

Navigation filtering is not a security boundary. Every future server action, API route, query, report and export must enforce permissions on the server.

## 5. Secrets and data

Never commit:
- `.env` files or OAuth credentials.
- Signing secrets, private keys, tokens or database credentials.
- Investor/client data or personal information.
- Confidential financial, operational, legal or risk registers.

Before connecting any source, approve its owner, lawful purpose, classification, authorised roles, reconciliation, retention, audit trail, encryption, backup, recovery, incident response and maker-checker controls.

Client AUM must remain distinct from corporate revenue/cash, sponsor funding, restricted funds and project-SPV capital.

## 6. Current release status

The application remains a source-controlled development scaffold:
- GitHub CI can validate the TypeScript and production build.
- Data sources remain disconnected.
- No production login is configured or claimed.
- No private production URL exists.
- No live business data is loaded.
- A public static presentation requires a separate explicit content and publication review.

Do not state that the Command Center is production-ready or privately secured until a server-capable, GitHub-authorised deployment model exists and every security and governance test has passed.