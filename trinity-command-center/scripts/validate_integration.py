#!/usr/bin/env python3
"""Static quality gates for the Trinity Command Center integration blueprint."""
from pathlib import Path
import sys
import yaml

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "trinity-command-center" / "integration-blueprint"
errors = []

def require(condition, message):
    if not condition:
        errors.append(message)

required_files = [
    BASE / "index.html",
    BASE / "openapi.yaml",
    BASE / "schema.sql",
    BASE / "README.md",
]
for path in required_files:
    require(path.is_file(), f"Missing required artifact: {path.relative_to(ROOT)}")

if not errors:
    spec = yaml.safe_load((BASE / "openapi.yaml").read_text(encoding="utf-8"))
    require(isinstance(spec, dict), "OpenAPI document must be a YAML mapping")
    require(str(spec.get("openapi", "")).startswith("3.1."), "OpenAPI version must be 3.1.x")
    require(bool(spec.get("info", {}).get("title")), "OpenAPI info.title is required")
    require(bool(spec.get("paths")), "OpenAPI paths must not be empty")
    paths = spec.get("paths", {})
    for endpoint in ("/health", "/kpi", "/events/project-progress", "/audit/events"):
        require(endpoint in paths, f"Required API path missing: {endpoint}")

    sql = (BASE / "schema.sql").read_text(encoding="utf-8").lower()
    for table in ("integration_source", "integration_event", "kpi_definition",
                  "kpi_observation", "audit_event"):
        require(f"create table if not exists trinity.{table}" in sql,
                f"Reference SQL should define table: {table}")
    require("primary key" in sql, "SQL schema must declare primary keys")
    require("references trinity." in sql, "SQL schema must declare foreign-key references")

    runbook = (BASE / "README.md").read_text(encoding="utf-8")
    for phrase in ("written authorization", "non-production", "UAT",
                   "production authorization", "secrets"):
        require(phrase.lower() in runbook.lower(),
                f"Runbook control is missing: {phrase}")

    html = (BASE / "index.html").read_text(encoding="utf-8")
    for artifact in ("openapi.yaml", "schema.sql", "README.md"):
        require(artifact in html, f"Integration page should link to {artifact}")
    require("not production" in html.lower() or "belum ada koneksi produksi" in html.lower(),
            "Integration page must clearly disclose non-production status")

if errors:
    print("TRINITY VALIDATION: FAILED")
    for item in errors:
        print(f" - {item}")
    sys.exit(1)

print("TRINITY VALIDATION: PASSED")
print("OpenAPI, reference SQL, runbook controls and published artifact links are present.")
