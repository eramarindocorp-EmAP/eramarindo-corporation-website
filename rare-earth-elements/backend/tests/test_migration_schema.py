import os
from sqlalchemy import create_engine, text

def test_migrations_create_required_tables_and_audit_trigger():
    database_url = os.environ["DATABASE_URL"]
    engine = create_engine(database_url)
    try:
        with engine.connect() as conn:
            tables = conn.execute(text("""
                SELECT tablename FROM pg_tables
                WHERE schemaname='public'
            """)).scalars().all()
            required = {"alembic_version", "projects", "project_members", "evidence", "risks", "audit_events"}
            assert required.issubset(set(tables))
            trigger_exists = conn.execute(text("""
                SELECT EXISTS (
                  SELECT 1 FROM pg_trigger
                  WHERE tgname='audit_events_immutable' AND NOT tgisinternal
                )
            """)).scalar_one()
            assert trigger_exists
    finally:
        engine.dispose()
