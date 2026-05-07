#!/usr/bin/env bash
set -euo pipefail

export PATH="/usr/lib/postgresql/15/bin:${PATH}"

PGDATA="${PGDATA:-/var/lib/postgresql/data}"
APP_DB_USER="${APP_DB_USER:-app}"
APP_DB_PASSWORD="${APP_DB_PASSWORD:-app}"
APP_DB_NAME="${APP_DB_NAME:-courses}"
POSTGRES_PORT="${POSTGRES_PORT:-5432}"
BACKEND_PORT="${PORT:-4000}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"

mkdir -p /var/run/postgresql "$PGDATA"
chown -R postgres:postgres /var/run/postgresql /var/lib/postgresql
chmod 2775 /var/run/postgresql

if [[ ! -s "$PGDATA/PG_VERSION" ]]; then
  su postgres -c "initdb -D '$PGDATA'" >/dev/null
fi

su postgres -c "postgres -D '$PGDATA' -h 127.0.0.1 -p '$POSTGRES_PORT'" &
postgres_pid=$!

cleanup() {
  for pid in "${frontend_pid:-}" "${backend_pid:-}" "${postgres_pid:-}"; do
    if [[ -n "${pid:-}" ]] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}

trap cleanup EXIT INT TERM

until pg_isready -h 127.0.0.1 -p "$POSTGRES_PORT" -U postgres >/dev/null 2>&1; do
  sleep 1
done

role_exists="$(su postgres -c "psql -tAc \"SELECT 1 FROM pg_roles WHERE rolname='${APP_DB_USER}'\"")"
if [[ "$role_exists" != "1" ]]; then
  su postgres -c "psql -v ON_ERROR_STOP=1 -d postgres -c \"CREATE ROLE ${APP_DB_USER} WITH LOGIN PASSWORD '${APP_DB_PASSWORD}'\""
else
  su postgres -c "psql -v ON_ERROR_STOP=1 -d postgres -c \"ALTER ROLE ${APP_DB_USER} WITH LOGIN PASSWORD '${APP_DB_PASSWORD}'\""
fi

db_exists="$(su postgres -c "psql -tAc \"SELECT 1 FROM pg_database WHERE datname='${APP_DB_NAME}'\"")"
if [[ "$db_exists" != "1" ]]; then
  su postgres -c "psql -v ON_ERROR_STOP=1 -d postgres -c \"CREATE DATABASE ${APP_DB_NAME} OWNER ${APP_DB_USER}\""
fi

export DATABASE_URL="${DATABASE_URL:-postgres://${APP_DB_USER}:${APP_DB_PASSWORD}@127.0.0.1:${POSTGRES_PORT}/${APP_DB_NAME}}"
export PORT="$BACKEND_PORT"
export FRONTEND_PORT

node /app/backend/dist/index.js &
backend_pid=$!

node /app/frontend/server.mjs &
frontend_pid=$!

wait -n "$postgres_pid" "$backend_pid" "$frontend_pid"
