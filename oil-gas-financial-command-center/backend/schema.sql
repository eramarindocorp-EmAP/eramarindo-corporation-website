-- ERAMARINDO OIL & GAS TRINITY FINANCIAL COMMAND CENTER
-- PostgreSQL reference schema. Review and adapt with DBA/security owner before production use.
BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS legal_entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  country_code char(2),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  asset_code text NOT NULL,
  name text NOT NULL,
  sector text NOT NULL CHECK (sector IN ('upstream','midstream','downstream')),
  location jsonb,
  status text NOT NULL DEFAULT 'planning',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entity_id, asset_code)
);

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  asset_id uuid REFERENCES assets(id),
  project_code text NOT NULL,
  name text NOT NULL,
  lifecycle_stage text NOT NULL DEFAULT 'screening'
    CHECK (lifecycle_stage IN ('screening','feasibility','finance_ready','fid_approved','execution','operations','closed','cancelled')),
  currency char(3) NOT NULL DEFAULT 'USD',
  approved_capex numeric(22,2),
  baseline_version integer NOT NULL DEFAULT 1,
  data_classification text NOT NULL DEFAULT 'confidential'
    CHECK (data_classification IN ('public','internal','confidential','restricted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entity_id, project_code)
);

CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  oidc_issuer text NOT NULL,
  oidc_subject text NOT NULL,
  email text NOT NULL,
  display_name text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(oidc_issuer, oidc_subject),
  UNIQUE(email)
);

CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text
);

CREATE TABLE IF NOT EXISTS permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY(role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS user_role_scopes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id),
  role_id uuid NOT NULL REFERENCES roles(id),
  entity_id uuid REFERENCES legal_entities(id),
  project_id uuid REFERENCES projects(id),
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  granted_by uuid REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (valid_until IS NULL OR valid_until > valid_from)
);

CREATE TABLE IF NOT EXISTS kpi_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  unit text NOT NULL,
  aggregation text NOT NULL DEFAULT 'last',
  owner_role text,
  threshold_warning numeric(22,6),
  threshold_critical numeric(22,6),
  definition text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kpi_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kpi_id uuid NOT NULL REFERENCES kpi_definitions(id),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  asset_id uuid REFERENCES assets(id),
  project_id uuid REFERENCES projects(id),
  source_system text NOT NULL,
  source_record_id text NOT NULL,
  observed_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  value numeric(22,6) NOT NULL,
  unit text NOT NULL,
  quality_status text NOT NULL CHECK (quality_status IN ('validated','manual','delayed','stale','quarantined','demo')),
  correlation_id uuid,
  UNIQUE(source_system, source_record_id)
);
CREATE INDEX IF NOT EXISTS idx_kpi_obs_latest ON kpi_observations(kpi_id, entity_id, observed_at DESC);

CREATE TABLE IF NOT EXISTS bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  bank_name text NOT NULL,
  account_label text NOT NULL,
  masked_account_ref text NOT NULL,
  currency char(3) NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked','closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cash_positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_account_id uuid NOT NULL REFERENCES bank_accounts(id),
  value_date date NOT NULL,
  balance numeric(22,2) NOT NULL,
  currency char(3) NOT NULL,
  source_system text NOT NULL,
  source_record_id text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  reconciliation_status text NOT NULL DEFAULT 'pending'
    CHECK (reconciliation_status IN ('pending','matched','exception','manual')),
  UNIQUE(source_system, source_record_id)
);

CREATE TABLE IF NOT EXISTS treasury_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  project_id uuid REFERENCES projects(id),
  request_code text NOT NULL UNIQUE,
  request_type text NOT NULL CHECK (request_type IN ('payment','transfer','fx','facility_drawdown','other')),
  beneficiary_name text NOT NULL,
  beneficiary_ref_masked text,
  amount numeric(22,2) NOT NULL CHECK (amount > 0),
  currency char(3) NOT NULL,
  purpose text NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','submitted','under_review','approved','rejected','released','reconciled','cancelled')),
  maker_user_id uuid NOT NULL REFERENCES app_users(id),
  checker_user_id uuid REFERENCES app_users(id),
  approver_user_id uuid REFERENCES app_users(id),
  releaser_user_id uuid REFERENCES app_users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (checker_user_id IS NULL OR checker_user_id <> maker_user_id),
  CHECK (approver_user_id IS NULL OR approver_user_id <> maker_user_id),
  CHECK (releaser_user_id IS NULL OR releaser_user_id <> maker_user_id)
);

CREATE TABLE IF NOT EXISTS treasury_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES treasury_requests(id),
  stage text NOT NULL CHECK (stage IN ('checker','approver','release','reconciliation')),
  actor_user_id uuid NOT NULL REFERENCES app_users(id),
  decision text NOT NULL CHECK (decision IN ('approved','rejected','released','matched','exception')),
  comment text,
  decided_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES legal_entities(id),
  project_id uuid REFERENCES projects(id),
  document_code text NOT NULL,
  title text NOT NULL,
  revision text NOT NULL,
  owner_user_id uuid REFERENCES app_users(id),
  classification text NOT NULL CHECK (classification IN ('public','internal','confidential','restricted')),
  object_key text NOT NULL,
  sha256 text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','approved','superseded','archived')),
  effective_at timestamptz,
  retention_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entity_id, document_code, revision),
  UNIQUE(object_key)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id bigserial PRIMARY KEY,
  event_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  actor_user_id uuid REFERENCES app_users(id),
  actor_service text,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text NOT NULL,
  entity_id uuid REFERENCES legal_entities(id),
  outcome text NOT NULL CHECK (outcome IN ('success','denied','failure')),
  reason text,
  request_id text,
  correlation_id text,
  source_ip inet,
  before_hash text,
  after_hash text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  CHECK (actor_user_id IS NOT NULL OR actor_service IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_events(resource_type, resource_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_events(actor_user_id, occurred_at DESC);

-- Application roles should receive INSERT/SELECT only as explicitly required.
-- Do not grant UPDATE or DELETE on audit_events to application identities.
REVOKE UPDATE, DELETE, TRUNCATE ON audit_events FROM PUBLIC;

CREATE TABLE IF NOT EXISTS integration_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  system_name text NOT NULL,
  data_domain text NOT NULL,
  access_mode text NOT NULL CHECK (access_mode IN ('read_only','controlled_write')),
  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed','testing','active','suspended')),
  last_success_at timestamptz,
  last_error_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS integration_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id uuid NOT NULL REFERENCES integration_sources(id),
  source_event_id text NOT NULL,
  event_type text NOT NULL,
  schema_version text NOT NULL,
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  quality_status text NOT NULL CHECK (quality_status IN ('validated','delayed','stale','quarantined','demo')),
  payload_hash text NOT NULL,
  correlation_id uuid,
  UNIQUE(source_id, source_event_id)
);

COMMIT;
