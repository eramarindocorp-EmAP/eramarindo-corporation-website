-- ERAMARINDO TRINITY ENERGY COMMAND CENTER
-- PostgreSQL logical schema draft. Not deployed.
-- Security: use a non-owner API role, managed credentials, TLS,
-- transaction-scoped identity context, and externally tested RLS policies.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE app_users (
  user_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  oidc_issuer text NOT NULL,
  oidc_subject text NOT NULL,
  display_name text,
  email_normalized text,
  account_status text NOT NULL DEFAULT 'active'
    CHECK (account_status IN ('active','suspended','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (oidc_issuer, oidc_subject)
);

CREATE TABLE app_roles (
  role_code text PRIMARY KEY,
  role_name text NOT NULL,
  description text NOT NULL
);

INSERT INTO app_roles(role_code,role_name,description) VALUES
 ('PUBLIC_READER','Public Reader','Public, source-cleared aggregates only'),
 ('PMO_ANALYST','PMO Analyst','Assigned portfolio/project operational records'),
 ('TECHNICAL_AUTHORITY','Technical Authority','Assigned technical data and validation'),
 ('FINANCE_CONTROLLER','Finance Controller','Restricted financial preparation and review'),
 ('INVESTMENT_COMMITTEE','Investment Committee','Approved investment packs and gate decisions'),
 ('SYSTEM_ADMIN','System Administrator','Technical identity and platform administration only')
ON CONFLICT (role_code) DO NOTHING;

CREATE TABLE user_role_assignments (
  assignment_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(user_id),
  role_code text NOT NULL REFERENCES app_roles(role_code),
  project_id text,
  granted_by uuid REFERENCES app_users(user_id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  CHECK (expires_at IS NULL OR expires_at > granted_at)
);

CREATE TABLE portfolio_projects (
  project_id text PRIMARY KEY,
  cluster text NOT NULL,
  project_name text NOT NULL,
  stage_code text NOT NULL DEFAULT 'G0'
    CHECK (stage_code IN ('G0','G1','G2','G3','G4','G5','G6','G7','G8','G9')),
  project_status text NOT NULL DEFAULT 'opportunity_only',
  target_bopd integer NOT NULL DEFAULT 0 CHECK (target_bopd >= 0),
  asset_id text,
  operator_id text,
  verified_current_bopd numeric(16,3),
  reserves_basis text,
  probability_of_success numeric(6,5) CHECK (probability_of_success BETWEEN 0 AND 1),
  data_classification text NOT NULL DEFAULT 'public'
    CHECK (data_classification IN ('public','internal','confidential','restricted')),
  source_record_id text,
  record_version integer NOT NULL DEFAULT 1 CHECK (record_version > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE authorised_data_sources (
  source_system_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_code text NOT NULL UNIQUE,
  source_name text NOT NULL,
  source_owner text NOT NULL,
  authorised_by text,
  data_sharing_agreement_ref text,
  allowed_measurement_types text[] NOT NULL,
  allowed_hydrocarbons text[] NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','active','suspended','revoked')),
  credential_reference text, -- secret-manager handle only; never store the secret
  last_successful_sync timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE production_ingestion_batches (
  batch_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_system_id uuid NOT NULL REFERENCES authorised_data_sources(source_system_id),
  source_batch_id text NOT NULL,
  source_generated_at timestamptz,
  received_at timestamptz NOT NULL DEFAULT now(),
  validation_status text NOT NULL DEFAULT 'unreviewed'
    CHECK (validation_status IN ('unreviewed','validated','rejected','superseded')),
  accepted_count integer NOT NULL DEFAULT 0 CHECK (accepted_count >= 0),
  rejected_count integer NOT NULL DEFAULT 0 CHECK (rejected_count >= 0),
  source_payload_hash text NOT NULL,
  idempotency_key text NOT NULL,
  reviewed_by uuid REFERENCES app_users(user_id),
  reviewed_at timestamptz,
  rejection_reason text,
  UNIQUE (source_system_id, source_batch_id),
  UNIQUE (source_system_id, idempotency_key),
  CHECK ((reviewed_at IS NULL) = (reviewed_by IS NULL))
);

CREATE TABLE production_measurements (
  measurement_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid REFERENCES production_ingestion_batches(batch_id),
  source_system_id uuid NOT NULL REFERENCES authorised_data_sources(source_system_id),
  project_id text REFERENCES portfolio_projects(project_id),
  asset_id text,
  field_id text,
  well_id text,
  measurement_type text NOT NULL
    CHECK (measurement_type IN ('production','lifting')),
  hydrocarbon text NOT NULL
    CHECK (hydrocarbon IN ('crude','condensate','ngl','gas')),
  value numeric(20,6) NOT NULL CHECK (value >= 0),
  unit text NOT NULL
    CHECK (unit IN ('bopd','stb_d','mmscfd','boe_d','bbl')),
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  source_recorded_at timestamptz,
  received_at timestamptz NOT NULL DEFAULT now(),
  validation_status text NOT NULL DEFAULT 'unreviewed'
    CHECK (validation_status IN ('unreviewed','validated','rejected','superseded')),
  source_reference text,
  measurement_basis jsonb NOT NULL DEFAULT '{}'::jsonb,
  reviewer_id uuid REFERENCES app_users(user_id),
  reviewed_at timestamptz,
  CHECK (period_end > period_start),
  CHECK ((reviewed_at IS NULL) = (reviewer_id IS NULL))
);

CREATE INDEX production_measurements_scope_period_idx
  ON production_measurements(project_id, measurement_type, hydrocarbon, period_start DESC);
CREATE INDEX production_measurements_status_period_idx
  ON production_measurements(validation_status, period_start DESC);

CREATE TABLE stage_gate_decisions (
  decision_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL REFERENCES portfolio_projects(project_id),
  from_stage text NOT NULL,
  requested_stage text NOT NULL,
  recommendation text NOT NULL
    CHECK (recommendation IN ('go','conditional_go','hold','rework','no_go')),
  rationale text NOT NULL CHECK (length(rationale) >= 30),
  evidence_references jsonb NOT NULL,
  submitted_by uuid NOT NULL REFERENCES app_users(user_id),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  checker_id uuid REFERENCES app_users(user_id),
  checked_at timestamptz,
  checker_decision text CHECK (checker_decision IN ('approved','rejected')),
  expected_project_version integer NOT NULL,
  request_idempotency_key text NOT NULL UNIQUE,
  CHECK (checker_id IS NULL OR checker_id <> submitted_by),
  CHECK ((checked_at IS NULL) = (checker_id IS NULL))
);

CREATE TABLE risk_register (
  risk_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text REFERENCES portfolio_projects(project_id),
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  likelihood smallint CHECK (likelihood BETWEEN 1 AND 5),
  impact smallint CHECK (impact BETWEEN 1 AND 5),
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','mitigating','accepted','closed')),
  owner_id uuid REFERENCES app_users(user_id),
  mitigation_plan text,
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE restricted_financial_models (
  model_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL REFERENCES portfolio_projects(project_id),
  model_version integer NOT NULL CHECK (model_version > 0),
  currency_code char(3) NOT NULL,
  as_of_date date NOT NULL,
  capex_amount numeric(22,2),
  opex_amount numeric(22,2),
  npv_amount numeric(22,2),
  irr numeric(10,6),
  dscr_min numeric(10,4),
  assumptions_ref text NOT NULL,
  model_status text NOT NULL DEFAULT 'draft'
    CHECK (model_status IN ('draft','review','approved','superseded')),
  prepared_by uuid NOT NULL REFERENCES app_users(user_id),
  reviewed_by uuid REFERENCES app_users(user_id),
  approved_by uuid REFERENCES app_users(user_id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, model_version)
);

CREATE TABLE audit_events (
  event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_sequence bigserial UNIQUE NOT NULL,
  actor_id uuid REFERENCES app_users(user_id),
  actor_role text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  correlation_id uuid NOT NULL,
  reason text,
  before_hash text,
  after_hash text,
  source_ip_hash text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX audit_events_entity_time_idx
  ON audit_events(entity_type, entity_id, occurred_at DESC);

-- Production activation checklist before enabling RLS:
-- 1. API connects using a restricted non-owner role (not table owner/superuser).
-- 2. OIDC token is validated server-side; role/project assignments are loaded from DB.
-- 3. API sets identity context with SET LOCAL inside each transaction.
-- 4. RLS policies are created and negative-tested for cross-project access.
-- 5. Audit inserts use a dedicated append-only writer; UPDATE/DELETE are denied.
-- This script intentionally does not claim complete RLS enforcement or production readiness.
