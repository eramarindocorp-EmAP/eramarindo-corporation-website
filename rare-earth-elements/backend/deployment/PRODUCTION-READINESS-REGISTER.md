# REE Production Readiness Register

**Status date:** 2026-12-07  
**Overall status:** Engineering foundation integrated; production activation is not yet authorized or technically provisioned.

| Workstream | Current evidence | Status | Closure evidence |
|---|---|---|---|
| Source integration | PR #18 merged to `main` | Complete | Merge commit recorded |
| Backend CI | CI passed on PR head and merge commit | Complete for tested revision | Re-run on every change |
| Database least privilege | CI creates admin/migrator/runtime roles and tests runtime DDL denial | CI verified | Validate grants/ownership on selected production database |
| Project authorization | Role and project membership tests in CI | CI verified | Security review and UAT |
| Static security analysis | CodeQL workflow added in this branch | Pending merge/run | Successful CodeQL result on main |
| Dependency review | Dependency Review workflow added in this branch | Pending merge/run | Successful PR check |
| Dependency maintenance | Dependabot configuration added in this branch | Pending activation | Confirm update PRs/alerts |
| Repository security settings | Requires repository administrator | Not verified | Secret scanning, push protection, alerts and rulesets verified in Settings |
| Identity and MFA | No production IdP configured | Blocked | Approved OIDC/SSO/MFA and role mapping |
| Runtime infrastructure | No production API runtime or DB provisioned | Blocked | Approved hosting, residency, network and database |
| Gateway and TLS | Not provisioned | Blocked | WAF, TLS, rate/size limits and CORS evidence |
| Central security logging | No production sink configured | Blocked | Protected sink, retention, alerting and access policy |
| Supply-chain hardening | New scanning workflows configured; action SHA pinning remains | In progress | Pin actions and remediate findings |
| Independent assurance | No independent test evidence | Blocked | Threat model, penetration test and closed remediation |
| Backup and recovery | No production database | Blocked | Backup policy and witnessed restore test |
| Data governance | Production data classification not approved | Blocked | Privacy, retention, residency and access approvals |
| UAT and sign-off | Not completed | Blocked | Signed UAT and operational/security approval |
| Production deployment | Not performed | Blocked | Explicit deployment authorization after gates close |

## Immediate execution sequence

1. Review and merge the GitHub readiness pull request after CI/security workflow validation.
2. Repository administrator verifies security settings and branch protection.
3. Select and approve a production runtime and database architecture; do not use GitHub Pages as an API host.
4. Configure OIDC/SSO/MFA and secrets through approved repository/environment or infrastructure secret management; never commit secret values.
5. Complete gateway, logging, backup, supply-chain, threat-model and independent test controls.
6. Conduct UAT and formal sign-off.
7. Only then request a separate, explicit production deployment authorization.

## Non-negotiable controls

- No secrets in source code, issues, logs, artifacts or public Pages.
- No confidential REE geological, assay, financial, legal or community records in the development scaffold.
- No production deployment based solely on a successful CI result.
- No Vercel integration under the current GitHub-first direction.
