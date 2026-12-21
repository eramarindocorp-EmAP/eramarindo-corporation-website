-- Apply as the reviewed migration/schema-owner role after 001_initial_schema.sql.
-- Create pmo_api separately via a trusted secret manager or local-only init script.
-- Runtime role must be LOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION, NOBYPASSRLS.
GRANT USAGE ON SCHEMA pmo TO pmo_api;
-- Tenants are not exposed as a global list to the API runtime.
GRANT SELECT ON pmo.app_users, pmo.tenant_memberships, pmo.projects,
  pmo.work_packages, pmo.procurement_lots, pmo.milestones, pmo.decision_gates,
  pmo.risk_items, pmo.permit_access, pmo.evidence_records, pmo.decisions,
  pmo.audit_events TO pmo_api;
-- Column-level update prevents changing tenant/project ownership or primary keys.
GRANT UPDATE (status, progress_percent, owner_role, target_date, evidence_reference, version, updated_at)
  ON pmo.work_packages TO pmo_api;
GRANT INSERT ON pmo.risk_items, pmo.audit_events TO pmo_api;
-- Deliberately no grants on pmo.tenants or pmo.restricted_financial_commitments.
-- Deliberately no UPDATE/DELETE grants on pmo.audit_events.
