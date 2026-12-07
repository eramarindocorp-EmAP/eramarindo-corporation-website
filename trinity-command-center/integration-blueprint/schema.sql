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
COMMIT;
