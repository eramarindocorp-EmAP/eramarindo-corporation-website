"""Bootstrap least-privilege PostgreSQL roles for the REE backend.

Run only against a dedicated REE database using a database administrator
credential. Passwords are supplied through environment variables and are
never written to SQL files or printed.
"""
import os

import psycopg
from psycopg import sql


ADMIN_DSN = os.environ["DATABASE_ADMIN_URL"].replace("postgresql+psycopg://", "postgresql://", 1)
MIGRATOR_PASSWORD = os.environ["REE_MIGRATOR_PASSWORD"]
APP_PASSWORD = os.environ["REE_APP_PASSWORD"]


def ensure_login_role(cursor, role_name: str, password: str) -> None:
    cursor.execute("SELECT 1 FROM pg_roles WHERE rolname = %s", (role_name,))
    statement = (
        sql.SQL("CREATE ROLE {} LOGIN PASSWORD {} NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT")
        if cursor.fetchone() is None
        else sql.SQL("ALTER ROLE {} WITH LOGIN PASSWORD {} NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT")
    )
    cursor.execute(
        statement.format(sql.Identifier(role_name), sql.Literal(password))
    )


def main() -> None:
    with psycopg.connect(ADMIN_DSN, autocommit=True) as connection:
        database_name = connection.info.dbname
        with connection.cursor() as cursor:
            # Install the required extension with the administrator identity;
            # the restricted migration role must not need database CREATE.
            cursor.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto")
            ensure_login_role(cursor, "ree_migrator", MIGRATOR_PASSWORD)
            ensure_login_role(cursor, "ree_app", APP_PASSWORD)

            database = sql.Identifier(database_name)
            cursor.execute(
                sql.SQL("GRANT CONNECT ON DATABASE {} TO ree_migrator, ree_app").format(database)
            )
            # Migrations only need CREATE on the target schema, not the database.
            cursor.execute("REVOKE CREATE ON SCHEMA public FROM PUBLIC")
            cursor.execute("GRANT USAGE, CREATE ON SCHEMA public TO ree_migrator")
            cursor.execute("GRANT USAGE ON SCHEMA public TO ree_app")
            cursor.execute(
                "ALTER DEFAULT PRIVILEGES FOR ROLE ree_migrator IN SCHEMA public "
                "GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ree_app"
            )
            cursor.execute(
                "ALTER DEFAULT PRIVILEGES FOR ROLE ree_migrator IN SCHEMA public "
                "GRANT USAGE, SELECT ON SEQUENCES TO ree_app"
            )


if __name__ == "__main__":
    main()
