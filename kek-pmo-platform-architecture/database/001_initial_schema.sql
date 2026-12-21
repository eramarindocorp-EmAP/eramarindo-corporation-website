-- KEK PMO Platform — PostgreSQL initial schema (draft)
-- Blueprint only. Review, threat-model, approve and back up before execution.
-- Never run against production without an approved migration plan.
BEGIN;

CREATE SCHEMA IF NOT EXISTS pmo;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE pmo.member_role AS ENUM ('platform_admin','project_director','pmo_manager','work_package_owner','procurement_legal_hse','independent_reviewer','auditor','viewer');
CREATE TYPE pmo.wp_status AS ENUM ('awaiting_authorization','not_started','in_progress','submitted_for_review','accepted','on_hold','closed');
CREATE TYPE pmo.risk_category AS ENUM ('risk','issue','dependency','change');
CREATE TYPE pmo.severity_level AS ENUM ('low','medium','high','critical');
CREATE TYPE pmo.record_status AS ENUM ('open','mitigating','under_review','closed','accepted');
CREATE TYPE pmo.decision_value AS ENUM ('go','hold','no_go');
CREATE TYPE pmo.classification AS ENUM ('public','internal','confidential','restricted');
CREATE TYPE pmo.evidence_scan_status AS ENUM ('pending_upload','quarantined','scanning','approved','rejected');

CREATE TABLE pmo.tenants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, name text NOT NULL,
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended','archived')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE pmo.app_users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), oidc_issuer text NOT NULL, oidc_subject text NOT NULL,
 display_name text NOT NULL, email_verified boolean NOT NULL DEFAULT false,
 status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended','disabled')),
 created_at timestamptz NOT NULL DEFAULT now(), last_seen_at timestamptz,
 UNIQUE(oidc_issuer,oidc_subject)
);
CREATE TABLE pmo.tenant_memberships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES pmo.tenants(id),
 user_id uuid NOT NULL REFERENCES pmo.app_users(id), role pmo.member_role NOT NULL,
 status text NOT NULL DEFAULT 'invited' CHECK(status IN ('invited','active','suspended','revoked')),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,user_id), UNIQUE(tenant_id,id)
);
CREATE TABLE pmo.projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES pmo.tenants(id),
 code text NOT NULL, name text NOT NULL,
 lifecycle_status text NOT NULL DEFAULT 'planning' CHECK(lifecycle_status IN ('planning','verification','procurement','execution','paused','closed')),
 data_classification pmo.classification NOT NULL DEFAULT 'internal',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,code), UNIQUE(tenant_id,id)
);
CREATE TABLE pmo.work_packages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, title text NOT NULL, description text,
 status pmo.wp_status NOT NULL DEFAULT 'awaiting_authorization',
 progress_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK(progress_percent BETWEEN 0 AND 100),
 owner_role text, target_date date, evidence_reference text,
 version integer NOT NULL DEFAULT 1 CHECK(version > 0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id), UNIQUE(tenant_id,project_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);
CREATE TABLE pmo.procurement_lots (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, title text NOT NULL,
 status text NOT NULL DEFAULT 'not_issued' CHECK(status IN ('not_issued','planned','issued','evaluation','awarded','mobilizing','active','closed','cancelled')),
 owner_role text, contract_reference text, evidence_reference text,
 version integer NOT NULL DEFAULT 1 CHECK(version > 0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id), UNIQUE(tenant_id,project_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);
CREATE TABLE pmo.milestones (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, title text NOT NULL, target_date date, actual_date date,
 status text NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','in_progress','submitted','accepted','delayed','cancelled')),
 owner_role text, evidence_reference text, version integer NOT NULL DEFAULT 1 CHECK(version > 0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);
CREATE TABLE pmo.decision_gates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, title text NOT NULL,
 status text NOT NULL DEFAULT 'not_ready' CHECK(status IN ('not_ready','ready_for_review','go','hold','no_go','superseded')),
 authority_role pmo.member_role NOT NULL, version integer NOT NULL DEFAULT 1 CHECK(version > 0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id), UNIQUE(tenant_id,project_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);
CREATE TABLE pmo.risk_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, title text NOT NULL, category pmo.risk_category NOT NULL, severity pmo.severity_level NOT NULL,
 description text NOT NULL, status pmo.record_status NOT NULL DEFAULT 'open',
 work_package_id uuid, procurement_lot_id uuid, owner_role text, due_date date,
 created_by uuid REFERENCES pmo.app_users(id), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id),
 FOREIGN KEY(tenant_id,project_id,work_package_id) REFERENCES pmo.work_packages(tenant_id,project_id,id),
 FOREIGN KEY(tenant_id,project_id,procurement_lot_id) REFERENCES pmo.procurement_lots(tenant_id,project_id,id)
);
CREATE TABLE pmo.permit_access (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 code text NOT NULL, activity text NOT NULL, authority text,
 status text NOT NULL DEFAULT 'not_requested' CHECK(status IN ('not_requested','in_preparation','submitted','approved','rejected','expired','not_applicable')),
 valid_from date, valid_until date, reference_number text, evidence_reference text,
 classification pmo.classification NOT NULL DEFAULT 'confidential',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,project_id,code), UNIQUE(tenant_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id),
 CHECK(valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from)
);
CREATE TABLE pmo.evidence_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 linked_entity_type text NOT NULL CHECK(linked_entity_type IN ('work_package','milestone','gate','risk_item','permit_access','procurement_lot')),
 linked_entity_id uuid NOT NULL, file_name text NOT NULL, media_type text NOT NULL,
 size_bytes bigint NOT NULL CHECK(size_bytes > 0), storage_key text NOT NULL UNIQUE,
 sha256 char(64) NOT NULL CHECK(sha256 ~ '^[0-9a-fA-F]{64}$'),
 classification pmo.classification NOT NULL DEFAULT 'confidential',
 scan_status pmo.evidence_scan_status NOT NULL DEFAULT 'pending_upload',
 uploaded_by uuid REFERENCES pmo.app_users(id), uploaded_at timestamptz NOT NULL DEFAULT now(),
 approved_at timestamptz, retention_until date, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tenant_id,id), FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);
CREATE TABLE pmo.decisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL, gate_id uuid NOT NULL,
 decision pmo.decision_value NOT NULL, rationale text NOT NULL CHECK(length(rationale) >= 20),
 conditions jsonb NOT NULL DEFAULT '[]'::jsonb, evidence_references jsonb NOT NULL,
 actor_id uuid NOT NULL REFERENCES pmo.app_users(id), recorded_at timestamptz NOT NULL DEFAULT now(),
 authority_checked boolean NOT NULL DEFAULT false CHECK(authority_checked = true),
 UNIQUE(tenant_id,id), FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id),
 FOREIGN KEY(tenant_id,gate_id) REFERENCES pmo.decision_gates(tenant_id,id)
);
CREATE TABLE pmo.restricted_financial_commitments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, project_id uuid NOT NULL,
 commitment_reference text NOT NULL,
 classification pmo.classification NOT NULL DEFAULT 'restricted' CHECK(classification='restricted'),
 status text NOT NULL CHECK(status IN ('draft','submitted','approved','rejected','cancelled','settled')),
 amount_minor bigint CHECK(amount_minor IS NULL OR amount_minor >= 0), currency char(3),
 maker_id uuid REFERENCES pmo.app_users(id), checker_id uuid REFERENCES pmo.app_users(id), approved_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(tenant_id,project_id,commitment_reference), UNIQUE(tenant_id,id),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id),
 CHECK(checker_id IS NULL OR maker_id IS NULL OR checker_id <> maker_id)
);
CREATE TABLE pmo.audit_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES pmo.tenants(id),
 project_id uuid, actor_id uuid REFERENCES pmo.app_users(id), actor_role text,
 action text NOT NULL, entity_type text NOT NULL, entity_id uuid,
 outcome text NOT NULL CHECK(outcome IN ('success','denied','failed')),
 request_id text NOT NULL, before_digest char(64), after_digest char(64),
 redacted_metadata jsonb NOT NULL DEFAULT '{}'::jsonb, occurred_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(tenant_id,project_id) REFERENCES pmo.projects(tenant_id,id)
);

CREATE INDEX idx_membership_tenant_user ON pmo.tenant_memberships(tenant_id,user_id);
CREATE INDEX idx_wp_project_status ON pmo.work_packages(tenant_id,project_id,status);
CREATE INDEX idx_risk_project_status ON pmo.risk_items(tenant_id,project_id,status,severity);
CREATE INDEX idx_milestone_project_date ON pmo.milestones(tenant_id,project_id,target_date);
CREATE INDEX idx_audit_project_time ON pmo.audit_events(tenant_id,project_id,occurred_at DESC);
CREATE INDEX idx_evidence_project_scan ON pmo.evidence_records(tenant_id,project_id,scan_status);

CREATE OR REPLACE FUNCTION pmo.reject_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 RAISE EXCEPTION 'pmo.audit_events is append-only';
END;
$$;
CREATE TRIGGER trg_audit_events_immutable
BEFORE UPDATE OR DELETE ON pmo.audit_events
FOR EACH ROW EXECUTE FUNCTION pmo.reject_audit_mutation();

-- Trusted API must SET LOCAL app.tenant_id only after validating user membership.
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY[
  'tenant_memberships','projects','work_packages','procurement_lots','milestones',
  'decision_gates','risk_items','permit_access','evidence_records','decisions',
  'restricted_financial_commitments','audit_events'
 ] LOOP
  EXECUTE format('ALTER TABLE pmo.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('ALTER TABLE pmo.%I FORCE ROW LEVEL SECURITY',t);
  EXECUTE format(
   'CREATE POLICY tenant_scope ON pmo.%I USING (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting(''app.tenant_id'', true), '''')::uuid)',
   t
  );
 END LOOP;
END $$;

-- Add explicit GRANTs only after provider/environment roles are approved.
-- Runtime credentials must not be superuser and must not have BYPASSRLS.
COMMIT;
