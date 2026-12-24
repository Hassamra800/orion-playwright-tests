#!/bin/bash
# Runs the three Playwright AI agents, one after another, without a chat.
#   npm run agents                      tests the next page that has no AI tests yet
#   npm run agents -- /admin/analytics  tests the page you choose
# You need Claude Code, and you must be signed in to it.
set -e
cd "$(dirname "$0")"

PAGE="$1"
if [ -z "$PAGE" ]; then
  for name in telephony analytics sessions confidence scorecards evaluation; do
    if [ ! -e "tests/ai-$name.spec.js" ]; then PAGE="/admin/$name"; break; fi
  done
fi
[ -n "$PAGE" ] || { echo "Every page has AI tests already."; exit 1; }
NAME="$(basename "$PAGE")"
PLAN="specs/$NAME-plan.md"
TESTS="tests/ai-$NAME.spec.js"

if [ -e "$TESTS" ]; then
  echo "$TESTS already exists. Choose another page, or rename the file first."
  exit 1
fi

echo "Page to test: $PAGE"
export AI=1 # let Playwright see the files of the agents
unset DISPLAY WAYLAND_DISPLAY # keep the browser windows hidden

# Is ORION running? Both the website and the server must answer
orion_answers() {
  curl --silent --fail --output /dev/null http://localhost:5173 &&
    curl --silent --fail --output /dev/null http://localhost:8000/health
}

if ! orion_answers; then
  echo "Starting ORION ..."
  setsid bash test-server/start.sh > /dev/null 2>&1 & # setsid: one group, so all its parts can be stopped together
  ORION=$!
  trap 'kill -- -$ORION 2> /dev/null; docker compose -f test-server/docker-compose.yml stop 2> /dev/null' EXIT
  until orion_answers; do
    kill -0 $ORION 2> /dev/null || { echo "ORION could not start. Is an old copy still using port 5173 or 8000?"; exit 1; }
    sleep 1
  done
fi

# agent <name> <task>: each agent may spend at most 2 dollars
agent() {
  echo
  echo "=== The $1 agent is working ..."
  nice claude -p "$2" --agent "playwright-test-$1" \
    --mcp-config .mcp.json --strict-mcp-config --setting-sources project \
    --permission-mode acceptEdits --allowedTools "mcp__playwright-test,Read,Glob,Grep" \
    --max-budget-usd 2 < /dev/null
}

agent planner "Create a small test plan for the page http://localhost:5173$PAGE of ORION. Seed file: tests/seed.spec.js (already signed in as administrator), project: chromium. Plan exactly 3 short, independent tests that do not change data in ORION. Save the plan as $PLAN. All tests belong in $TESTS."
[ -f "$PLAN" ] || { echo "The planner did not save a plan."; exit 1; }

agent generator "Generate all tests of the plan $PLAN into the one file $TESTS. Use JavaScript with require(), and test and expect from ../fixtures/orion. Seed file: tests/seed.spec.js, project: chromium."
[ -f "$TESTS" ] || { echo "The generator did not write the tests."; exit 1; }

agent healer "Run the tests in $TESTS (project chromium). Repair every test that fails, is not reliable, or passes without proving anything. Change only that file. If the application itself is wrong, do not hide it: say so."

echo
echo "=== Final check"
nice npx playwright test "$TESTS" --project=chromium
