# Eramarindo Papua Strategic Initiative 2026–2045

Static strategy-profile microsite for all six provinces of Tanah Papua.

## Status and guardrails
- Strategic conclusion: **Conditional GO for preparation and validation only**.
- This site is a strategic profile and planning reference, not a Board approval, funding agreement, procurement authorization, investment approval, or permission to begin field activities.
- Budget scenarios Rp5B / Rp10B / Rp25B / Rp50B are planning simulations only. Rp10B is a comparison baseline, not an approved ceiling.
- Assessment funds, future social-program funds, and commercial-investment funds must remain separately governed and accounted for.
- The site is nonpartisan, civilian-focused, nonviolent, and rights-respecting.

## Pages
- `index.html`: strategy profile, six provincial cards and photos, six pillars, interactive budget scenario simulator, detailed cost components, TOR overview, roadmap, governance, safeguards, KPI and conclusion.
- `appendices.html`: four scenario tables, provincial allocations, 54-line detailed BOQ, 12 assessment workstreams, procurement, RACI, risk register and draft Board resolution.
- `BOQ-DETAIL-BASELINE-RP10B.csv`: line-item BOQ export.
- `ASSET-CREDITS.md`: photo credits and licenses.

## Deployment
- Static HTML; no build step or runtime environment variables required.
- Published as a subdirectory of the Eramarindo Corporation website through GitHub Pages.
- Public path: `/papua-strategic-initiative/`.
- Deployment is triggered by updates to the `main` branch through the repository's GitHub Actions workflow.

## Local preview
Open `index.html` in a browser or run `python -m http.server 8080` from this directory.
