CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS projects (
 project_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_code varchar(40) NOT NULL UNIQUE,
 project_name varchar(180) NOT NULL,
 country_code char(2) NOT NULL DEFAULT 'ID',
 province_code varchar(40),
 commodity varchar(120) NOT NULL,
 project_stage varchar(24) NOT NULL DEFAULT 'prospect'
 CHECK(project_stage IN ('prospect','screening','exploration','study','development','operation','suspended','closed')),
 created_by varchar(255) NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS project_members (
 project_id uuid NOT NULL REFERENCES projects(project_id) ON DELETE RESTRICT,
 subject varchar(255) NOT NULL,
 membership_role varchar(20) NOT NULL CHECK(membership_role IN ('owner','member')),
 granted_by varchar(255) NOT NULL,
 granted_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz,
 PRIMARY KEY(project_id,subject)
);
CREATE INDEX IF NOT EXISTS project_members_subject_idx ON project_members(subject,project_id) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS evidence (
 evidence_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid NOT NULL REFERENCES projects(project_id),
 category varchar(24) NOT NULL CHECK(category IN ('geology','assay','market','legal','technical','environmental','community','finance','other')),
 title varchar(200) NOT NULL, source_reference text NOT NULL, observed_at date NOT NULL,
 verification_status varchar(20) NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','under_review','verified','rejected')),
 confidentiality varchar(20) NOT NULL DEFAULT 'internal' CHECK(confidentiality IN ('public','internal','confidential','restricted')),
 uploaded_by varchar(255) NOT NULL, uploaded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS risks (
 risk_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES projects(project_id),
 category varchar(30) NOT NULL, title varchar(200) NOT NULL,
 likelihood smallint NOT NULL CHECK(likelihood BETWEEN 1 AND 5),
 impact smallint NOT NULL CHECK(impact BETWEEN 1 AND 5),
 risk_owner varchar(255) NOT NULL, mitigation_plan text,
 status varchar(20) NOT NULL DEFAULT 'open' CHECK(status IN ('open','mitigating','accepted','closed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_events (
 audit_event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid NOT NULL REFERENCES projects(project_id),
 actor_subject varchar(255) NOT NULL, action varchar(100) NOT NULL,
 entity_type varchar(80) NOT NULL, entity_id uuid NOT NULL,
 event_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS evidence_project_date_idx ON evidence(project_id,observed_at DESC);
CREATE INDEX IF NOT EXISTS risks_project_status_idx ON risks(project_id,status);
CREATE INDEX IF NOT EXISTS audit_project_time_idx ON audit_events(project_id,event_at DESC);
CREATE OR REPLACE FUNCTION block_audit_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'audit_events are append-only'; END; $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS audit_events_immutable ON audit_events;
CREATE TRIGGER audit_events_immutable BEFORE UPDATE OR DELETE ON audit_events
FOR EACH ROW EXECUTE FUNCTION block_audit_mutation();
