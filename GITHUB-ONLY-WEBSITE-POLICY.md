# Eramarindo Corporation — GitHub-Only Website Policy

**Status:** Approved operating standard  
**Effective branch:** `main`  
**Public website:** https://eramarindocorp-emap.github.io/eramarindo-corporation-website/

## 1. Exclusive website platform

GitHub is the sole approved platform for this public website's source control, change history, quality checks, build workflow, static hosting and publication.

| Responsibility | Approved GitHub capability |
|---|---|
| Source of truth | This GitHub repository |
| Change management | Git commits, branches and pull requests |
| Quality checks | GitHub Actions |
| Static website hosting | GitHub Pages |
| Public files and assets | Versioned files in this repository |
| Publication history | GitHub Actions and repository commit history |

## 2. Prohibited alternative website deployment targets

Do not configure, publish or mirror this public website through Vercel, Netlify, Cloudflare Pages, Firebase Hosting, Render, Railway, Fly.io, AWS Amplify or another alternative static website host.

Do not add alternative-host deployment manifests, deployment tokens, provider-specific deployment actions or production publishing commands to this repository's website workflows.

## 3. Approved publication flow

1. Commit reviewed website source and assets to this repository.
2. Run static validation and quality gates through GitHub Actions.
3. Publish the static site through GitHub Pages from the approved `main` branch.
4. Verify the public GitHub Pages URL and the deployment run.
5. Keep the repository commit and Actions run as the publication evidence.

A successful validation is not, by itself, proof of a successful publication. Verify the GitHub Pages deployment result separately.

## 4. Boundary for external links and embedded content

The GitHub-only rule applies to the website platform and publication infrastructure. It does not prohibit ordinary outbound links to official institutions, publishers, news sources or reference websites.

A third-party content link or optional embedded reference is not a hosting provider. However, the website's source code, locally maintained files, images, stylesheets, scripts, search index and sitemap must remain versioned in this GitHub repository wherever technically and legally possible. External content services must not become an alternative website host, build system, repository or publication pipeline.

## 5. Security and governance

- Never commit credentials, API keys, deployment tokens, private keys or confidential corporate records.
- Keep public Pages content suitable for unrestricted public access.
- Mark preliminary, illustrative, candidate and feasibility-stage information accurately.
- Do not imply approval, funding, disbursement, partnership or operational readiness without verified authorization.
- Keep private backend or sensitive operational data out of this public static website.
- Any proposed exception to this GitHub-only policy requires explicit approval from the authorized corporate decision-maker before implementation.

## 6. Automated enforcement

The repository workflow runs `scripts/validate-github-only-deployment.mjs`. The validator rejects known alternative hosting manifests, provider-specific deploy actions and alternative-host production deploy commands in website workflows.

**Operating principle: ONE PLATFORM — GITHUB.**
