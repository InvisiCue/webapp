#!/bin/bash
# Applies the database files to an empty Postgres and checks the rules. Uses PGHOST/PGUSER/PGPASSWORD. A few seconds.
set -euo pipefail
cd "$(dirname "$0")/.."
q() { PGOPTIONS="-c client_min_messages=warning" psql -qAt -v ON_ERROR_STOP=1 -f "$1" >/dev/null; }
q tests/supabase-stubs.sql
for f in migrations/*.sql migrations/*.sql; do q "$f"; done # twice: must be safe to re-run
out="$(psql -qAt -f tests/security-test.sql 2>/dev/null; psql -qAt -f tests/dashboard-test.sql 2>/dev/null)"
bad="$(grep -E '^[TD][0-9]+ .*\|(f|)$' <<<"$out" || true)"
passed="$(grep -cE '^[TD][0-9]+ .*\|t$' <<<"$out" || true)"
echo "$passed database checks passed"
[ -z "$bad" ] || { echo "FAILED:"; echo "$bad"; exit 1; }
[ "$passed" -eq 27 ] || { echo "Expected 27. A test did not run."; exit 1; }
