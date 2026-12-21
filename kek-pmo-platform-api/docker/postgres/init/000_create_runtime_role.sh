#!/bin/sh
set -eu

: "${PMO_API_DB_PASSWORD:?PMO_API_DB_PASSWORD must be set for local development}"
if [ "${PMO_API_DB_PASSWORD}" = "REPLACE_WITH_RANDOM_LOCAL_RUNTIME_PASSWORD" ]; then
  echo "Refusing to create the API role with the example placeholder password." >&2
  exit 1
fi

escaped_password=$(printf "%s" "$PMO_API_DB_PASSWORD" | sed "s/'/''/g")
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 <<SQL
CREATE ROLE pmo_api
  LOGIN PASSWORD '$escaped_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
SQL
