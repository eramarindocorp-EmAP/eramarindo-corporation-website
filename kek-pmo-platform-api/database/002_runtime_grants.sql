-- Apply as the reviewed migration/schema-owner role after 001_initial_schema.sql.
-- Create pmo_api separately through the database administration console; never store its password here.
-- Required role shape: LOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION, NOBYPASSRLS.
GRANT USAGE ON SCHEMA pmo TO pmo_api;
GRANT SELECT ON pmo.tenants, pmo.app_users, pmo.tenant_memberships, pmo.projects,
  pmo.work_packages, pmo.procurement_lots, pmo.milestones, pmo.decision_gates,
  pmo.risk_items, pmo.permit_access, pmo.evidence_records, pmo.decisions,
  pmo.audit_events TO pmo_api;
GRANT UPDATE ON pmo.work_packages TO pmo_api;
GRANT INSERT ON pmo.risk_items, pmo.audit_events TO pmo_api;
-- Deliberately no grants on pmo.restricted_financial_commitments.
-- Deliberately no UPDATE/DELETE grants on pmo.audit_events.
