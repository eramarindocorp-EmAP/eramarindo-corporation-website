# EIFC — GitHub-only Deployment Standard

## Authorised use of GitHub

GitHub is the exclusive project platform for source control, code review, CI validation, documentation and any approved static publication.

| Capability | GitHub component | Permitted scope |
|---|---|---|
| Source of truth | Repository | Application source and documentation |
| Change control | Branches and pull requests | Reviewed and traceable changes |
| Build validation | GitHub Actions | Install, lint/typecheck, compile and test |
| Public website | GitHub Pages | Static, non-confidential content only |
| Delivery evidence | Actions runs and releases | Build/deployment records |

## No external hosting

Do not configure Firebase, Vercel, Supabase, Render, Railway or another external application-hosting provider for this project unless the platform rule is formally changed by the owner.

## Runtime limitation

GitHub Pages is static hosting. It cannot run the Next.js/Auth.js server, API routes or server-side access controls in this scaffold. GitHub Actions is a CI runner, not a persistent application server. A successful workflow therefore confirms a build, not a live dashboard.

## Safe delivery under the current constraint

1. Continue to store all code and documents in GitHub.
2. Use GitHub Actions for repeatable build and security validation.
3. Publish through GitHub Pages only a specifically approved public static edition.
4. Keep all confidential data, credentials and private records out of the public repository and deployment artifact.
5. Do not simulate secure login in browser code.
6. Keep the Auth.js server workspace as a non-production source scaffold until a GitHub-authorised server runtime is available.

## Release checklist

- [ ] Pull request reviewed and merged to the approved branch.
- [ ] GitHub Actions checks pass.
- [ ] Static publication scope reviewed for confidentiality.
- [ ] No secret or private data exists in the Pages artifact.
- [ ] Public/production status accurately labelled.
- [ ] Data sources remain disconnected until governance approvals are recorded.
