-- Trinity Integration Reference Schema
-- PostgreSQL 15+ | DESIGN TEMPLATE ONLY
-- Review with DBA, security, data owners and legal/privacy before deployment.
BEGIN;
CREATE SCHEMA IF NOT EXISTS trinity;

CREATE TABLE IF NOT EXISTS trinity.integration_source (
  source_id UUID PRIMARY KEY,
  source_code VARCHAR(80) NOT NULL UNIQUE,
  source_name VARCHAR(160) NOT NULL,
  domain VARCHAR(80) NOT NULL,
  system_of_record BOOLEAN NOT NULL DEFAULT FALSE,
  owner_role VARCHAR(120) NOT NULL,
  classification VARCHAR(30) NOT NULL DEFAULT 'internal'
    CHECK (classification IN ('public','internal','confidential','restricted')),
  status VARCHAR(20) NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed','approved','testing','active','suspended','retired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trinity.integration_event (
  event_id UUID PRIMARY KEY,
  source_id UUID NOT NULL REFERENCES trinity.integration_source(source_id),
  event_type VARCHAR(120) NOT NULL,
  schema_version VARCHAR(20) NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  correlation_id UUID NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL,
  payload JSONB NOT NULL,
  processing_status VARCHAR(20) NOT NULL DEFAULT 'received'
    CHECK (processing_status IN ('received','validated','processed','rejected','quarantined')),
  validation_message TEXT,
  UNIQUE(source_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS ix_integration_event_received ON trinity.integration_event(received_at DESC);
CREATE INDEX IF NOT EXISTS ix_integration_event_correlation ON trinity.integration_event(correlation_id);
CREATE INDEX IF NOT EXISTS ix_integration_event_status ON trinity.integration_event(processing_status, received_at);

CREATE TABLE IF NOT EXISTS trinity.kpi_definition (
  kpi_id VARCHAR(100) PRIMARY KEY,
  domain VARCHAR(80) NOT NULL,
  kpi_name VARCHAR(180) NOT NULL,
  definition TEXT NOT NULL,
  formula TEXT NOT NULL,
  unit VARCHAR(40) NOT NULL,
  owner_role VARCHAR(120) NOT NULL,
  source_code VARCHAR(80) NOT NULL REFERENCES trinity.integration_source(source_code),
  frequency VARCHAR(30) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  approved_reference VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trinity.kpi_observation (
  observation_id UUID PRIMARY KEY,
  kpi_id VARCHAR(100) NOT NULL REFERENCES trinity.kpi_definition(kpi_id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  observed_value NUMERIC(24,6) NOT NULL,
  unit VARCHAR(40) NOT NULL,
  source_event_id UUID REFERENCES trinity.integration_event(event_id),
  validation_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (validation_status IN ('pending','validated','rejected')),
  validated_by_role VARCHAR(120),
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start)
);
CREATE INDEX IF NOT EXISTS ix_kpi_observation_period ON trinity.kpi_observation(kpi_id, period_start, period_end);

CREATE TABLE IF NOT EXISTS trinity.audit_event (
  audit_id UUID PRIMARY KEY,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_subject VARCHAR(160) NOT NULL,
  actor_role VARCHAR(120) NOT NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(160) NOT NULL,
  outcome VARCHAR(30) NOT NULL,
  correlation_id UUID NOT NULL,
  source_ip INET,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS ix_audit_event_time ON trinity.audit_event(occurred_at DESC);
CREATE INDEX IF NOT EXISTS ix_audit_event_resource ON trinity.audit_event(resource_type, resource_id);

-- Production requirements:
-- Dedicated least-privilege DB roles; row-level security where needed;
-- secrets in a vault; retention, backup, encryption and immutable audit policy;
-- restricted direct writes; reviewed and versioned migrations.

-- ICOR economic observation: same period, currency and price basis are mandatory.
-- ICOR = incremental capital formation / incremental output.
-- This is not a substitute for project NPV, IRR, DSCR or payback.
CREATE TABLE IF NOT EXISTS trinity.icor_observation (
  observation_id UUID PRIMARY KEY,
  scope_type VARCHAR(20) NOT NULL CHECK (scope_type IN ('portfolio','sector','project')),
  scope_id VARCHAR(100) NOT NULL,
  sector_code VARCHAR(40) NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  incremental_capital_formation NUMERIC(24,6) NOT NULL CHECK (incremental_capital_formation >= 0),
  incremental_output NUMERIC(24,6) NOT NULL CHECK (incremental_output > 0),
  currency_code CHAR(3) NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'
),
  price_basis VARCHAR(12) NOT NULL CHECK (price_basis IN ('constant','current')),
  base_year SMALLINT,
  icor_value NUMERIC(24,6) GENERATED ALWAYS AS
    (incremental_capital_formation / NULLIF(incremental_output, 0)) STORED,
  source_id UUID NOT NULL REFERENCES trinity.integration_source(source_id),
  source_reference VARCHAR(500) NOT NULL,
  methodology_version VARCHAR(40) NOT NULL,
  data_owner VARCHAR(120) NOT NULL,
  validation_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (validation_status IN ('pending','validated','rejected')),
  approved_by_role VARCHAR(120),
  approval_reference VARCHAR(160),
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start),
  CHECK (price_basis <> 'constant' OR base_year IS NOT NULL),
  UNIQUE(scope_type, scope_id, period_start, period_end, methodology_version)
);
CREATE INDEX IF NOT EXISTS ix_icor_observation_scope_period
  ON trinity.icor_observation(scope_type, scope_id, period_start, period_end);
CREATE INDEX IF NOT EXISTS ix_icor_observation_validation
  ON trinity.icor_observation(validation_status, period_end DESC);

-- Project cash-flow metrics remain separate from economic ICOR.
CREATE TABLE IF NOT EXISTS trinity.project_financial_metric (
  metric_id UUID PRIMARY KEY,
  project_id VARCHAR(100) NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  currency_code CHAR(3) NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'
),
  npv NUMERIC(24,6),
  irr_percent NUMERIC(12,6),
  dscr NUMERIC(12,6) CHECK (dscr IS NULL OR dscr >= 0),
  payback_years NUMERIC(12,6) CHECK (payback_years IS NULL OR payback_years >= 0),
  source_id UUID NOT NULL REFERENCES trinity.integration_source(source_id),
  source_reference VARCHAR(500) NOT NULL,
  validation_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (validation_status IN ('pending','validated','rejected')),
  approved_by_role VARCHAR(120),
  approval_reference VARCHAR(160),
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start)
);
CREATE INDEX IF NOT EXISTS ix_project_financial_metric_project_period
  ON trinity.project_financial_metric(project_id, period_start, period_end);


-- OceanSight marine industry extension.
-- Candidate locations remain candidates until a separately approved feasibility and investment gate.
CREATE TABLE IF NOT EXISTS trinity.marine_facility_candidate (
  facility_id UUID PRIMARY KEY,
  facility_code VARCHAR(80) NOT NULL UNIQUE,
  facility_name VARCHAR(180) NOT NULL,
  facility_type VARCHAR(80) NOT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'ID',
  province_code VARCHAR(20),
  province_name VARCHAR(120),
  region_code VARCHAR(30),
  latitude NUMERIC(9,6) CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  longitude NUMERIC(9,6) CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  screening_status VARCHAR(24) NOT NULL DEFAULT 'candidate'
    CHECK (screening_status IN ('candidate','feasibility','approved','rejected','operational','suspended','retired')),
  approval_reference VARCHAR(160),
  source_id UUID REFERENCES trinity.integration_source(source_id),
  data_owner_role VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (screening_status NOT IN ('approved','operational') OR approval_reference IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS ix_marine_facility_region_status
  ON trinity.marine_facility_candidate(region_code, screening_status);

CREATE TABLE IF NOT EXISTS trinity.marine_commodity (
  commodity_code VARCHAR(60) PRIMARY KEY,
  commodity_name VARCHAR(160) NOT NULL,
  segment VARCHAR(24) NOT NULL
    CHECK (segment IN ('capture_fisheries','aquaculture','processing')),
  scientific_name VARCHAR(180),
  status VARCHAR(20) NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed','approved','active','retired')),
  owner_role VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trinity.marine_kpi_context (
  observation_id UUID PRIMARY KEY REFERENCES trinity.kpi_observation(observation_id),
  region_code VARCHAR(30),
  facility_id UUID REFERENCES trinity.marine_facility_candidate(facility_id),
  commodity_code VARCHAR(60) REFERENCES trinity.marine_commodity(commodity_code),
  data_quality_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (data_quality_status IN ('pending','validated','rejected','stale')),
  source_reference VARCHAR(500) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_marine_kpi_context_region
  ON trinity.marine_kpi_context(region_code, commodity_code);

-- Audit records are append-only for application roles. DB ownership/superuser remains
-- privileged and must be controlled separately through infrastructure access governance.
CREATE OR REPLACE FUNCTION trinity.reject_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $
BEGIN
  RAISE EXCEPTION 'trinity.audit_event is append-only; UPDATE and DELETE are prohibited';
END;
$;
DROP TRIGGER IF EXISTS trg_audit_event_append_only ON trinity.audit_event;
CREATE TRIGGER trg_audit_event_append_only
  BEFORE UPDATE OR DELETE ON trinity.audit_event
  FOR EACH ROW EXECUTE FUNCTION trinity.reject_audit_mutation();

COMMIT;
