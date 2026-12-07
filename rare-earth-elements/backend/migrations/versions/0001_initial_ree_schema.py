"""Initial REE governance schema.

Revision ID: 0001_initial
Revises:
"""
from alembic import op

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    op.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")
    op.execute("""CREATE TABLE projects (
      project_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_code varchar(40) NOT NULL UNIQUE,
      project_name varchar(180) NOT NULL,
      country_code char(2) NOT NULL DEFAULT 'ID',
      province_code varchar(40),
      commodity varchar(120) NOT NULL,
      project_stage varchar(24) NOT NULL DEFAULT 'prospect'
        CHECK(project_stage IN ('prospect','screening','exploration','study','development','operation','suspended','closed')),
      created_by varchar(255) NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )""")
    op.execute("""CREATE TABLE project_members (
      project_id uuid NOT NULL REFERENCES projects(project_id) ON DELETE RESTRICT,
      subject varchar(255) NOT NULL,
      membership_role varchar(20) NOT NULL CHECK(membership_role IN ('owner','member')),
      granted_by varchar(255) NOT NULL,
      granted_at timestamptz NOT NULL DEFAULT now(),
      revoked_at timestamptz,
      PRIMARY KEY(project_id,subject)
    )""")
    op.execute("CREATE INDEX project_members_subject_idx ON project_members(subject,project_id) WHERE revoked_at IS NULL")
    op.execute("""CREATE TABLE evidence (
      evidence_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL REFERENCES projects(project_id),
      category varchar(24) NOT NULL CHECK(category IN ('geology','assay','market','legal','technical','environmental','community','finance','other')),
      title varchar(200) NOT NULL,
      source_reference text NOT NULL,
      observed_at date NOT NULL,
      verification_status varchar(20) NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','under_review','verified','rejected')),
      confidentiality varchar(20) NOT NULL DEFAULT 'internal' CHECK(confidentiality IN ('public','internal','confidential','restricted')),
      uploaded_by varchar(255) NOT NULL,
      uploaded_at timestamptz NOT NULL DEFAULT now()
    )""")
    op.execute("""CREATE TABLE risks (
      risk_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL REFERENCES projects(project_id),
      category varchar(30) NOT NULL,
      title varchar(200) NOT NULL,
      likelihood smallint NOT NULL CHECK(likelihood BETWEEN 1 AND 5),
      impact smallint NOT NULL CHECK(impact BETWEEN 1 AND 5),
      risk_owner varchar(255) NOT NULL,
      mitigation_plan text,
      status varchar(20) NOT NULL DEFAULT 'open' CHECK(status IN ('open','mitigating','accepted','closed')),
      created_at timestamptz NOT NULL DEFAULT now()
    )""")
    op.execute("""CREATE TABLE audit_events (
      audit_event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id uuid NOT NULL REFERENCES projects(project_id),
      actor_subject varchar(255) NOT NULL,
      action varchar(100) NOT NULL,
      entity_type varchar(80) NOT NULL,
      entity_id uuid NOT NULL,
      event_at timestamptz NOT NULL DEFAULT now()
    )""")
    op.execute("CREATE INDEX evidence_project_date_idx ON evidence(project_id,observed_at DESC)")
    op.execute("CREATE INDEX risks_project_status_idx ON risks(project_id,status)")
    op.execute("CREATE INDEX audit_project_time_idx ON audit_events(project_id,event_at DESC)")
    op.execute("""CREATE FUNCTION block_audit_mutation() RETURNS trigger AS $$
      BEGIN RAISE EXCEPTION 'audit_events are append-only'; END;
      $$ LANGUAGE plpgsql""")
    op.execute("""CREATE TRIGGER audit_events_immutable
      BEFORE UPDATE OR DELETE ON audit_events
      FOR EACH ROW EXECUTE FUNCTION block_audit_mutation()""")

def downgrade():
    op.execute("DROP TRIGGER IF EXISTS audit_events_immutable ON audit_events")
    op.execute("DROP FUNCTION IF EXISTS block_audit_mutation()")
    op.execute("DROP TABLE IF EXISTS audit_events")
    op.execute("DROP TABLE IF EXISTS risks")
    op.execute("DROP TABLE IF EXISTS evidence")
    op.execute("DROP TABLE IF EXISTS project_members")
    op.execute("DROP TABLE IF EXISTS projects")
