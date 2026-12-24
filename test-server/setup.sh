#!/bin/bash
# Run once: gets ORION ready for testing.
set -e
cd "$(dirname "$0")/.."

# 1. Download ORION (always the same version, so results can be repeated)
if [ ! -d orion-app ]; then
  git clone --quiet --branch develop https://github.com/WasifAli9/ORION.git orion-app
  git -C orion-app checkout --quiet ead1ad1fdc310a16e1a7287aacf74e228e5bf546
fi

# 2. Install the server and the website at the same time
(cd orion-app/backend && uv sync --no-dev --quiet) &
SERVER=$!
(cd orion-app/frontend && npm ci --no-audit --no-fund --silent &&
  VITE_ORION_API=http://localhost:8000 VITE_ORION_WS=ws://localhost:8000/ws/chat npx vite build --logLevel warn) &
WEBSITE=$!
wait $SERVER
wait $WEBSITE

echo "ORION is ready for testing."
