#!/bin/bash
# Starts the databases, the ORION server (port 8000) and the ORION website (port 5173).
set -e
cd "$(dirname "$0")/.."
TESTS="$PWD"

docker compose -f test-server/docker-compose.yml up -d --wait

# Load the made-up test settings
set -a
source test-server/settings.env
set +a
export QUERY_ENGINE_FILE="$TESTS/test-server/topics.json"
export KB_DIR="$TESTS/test-server/data/kb"
export LOG_DIR="$TESTS/test-server/data/logs"
mkdir -p "$KB_DIR" "$LOG_DIR"

cd "$TESTS/orion-app/backend"
.venv/bin/alembic upgrade head
.venv/bin/uvicorn orion.api:app --port 8000 --log-level warning &
SERVER=$!
trap 'kill $SERVER' EXIT

# Wait until the server answers. Only then start the website, so no test begins too early.
until curl --silent --fail --output /dev/null http://localhost:8000/health; do
  kill -0 $SERVER || exit 1 # stop if the server has crashed
  sleep 0.5
done

cd "$TESTS/orion-app/frontend"
npx vite preview --port 5173 --strictPort
