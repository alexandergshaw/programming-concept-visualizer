#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $GITHUB_REF == refs/heads/verify-visualizer-landing-goals ]]
driver="$GITHUB_WORKSPACE/.landing-browser"
root="$RUNNER_TEMP/landing-browser"
candidate="$root/candidate"
evidence="$root/evidence"
read -r sha tree mode < "$driver/candidate.txt"
[[ $sha =~ ^[a-f0-9]{40}$ && $tree =~ ^[a-f0-9]{40}$ ]]
mkdir -p "$candidate" "$evidence" "$root/public"
node "$driver/mailbox.mjs" keys "$root/runner"
cp "$root/runner.public.pem" "$root/public/runner.public.pem"
finish() {
  status=$?
  trap - EXIT
  if [[ -n ${server_pid:-} ]]; then kill "$server_pid" 2>/dev/null || true; fi
  printf '%s\n' "$status" > "$evidence/runner-exit.txt"
  tar -C "$evidence" -czf "$root/browser.tar.gz" .
  node "$driver/mailbox.mjs" seal "$root/runner.private.pem" "$driver/owner.public.pem" "$GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT:browser:out" "$root/browser.tar.gz" "$root/public/browser.sealed.json"
  exit "$status"
}
trap finish EXIT
npm install --prefix "$root/playwright" --no-save playwright@1.58.2 > "$evidence/playwright-install.log" 2>&1
export PLAYWRIGHT_PACKAGE="$root/playwright/node_modules/playwright/package.json"
google-chrome --version > "$evidence/chrome-version.txt"
if [[ $mode == production ]]; then
  export BROWSER_PRODUCTION=1
  cp "$driver/vercel-provenance.json" "$evidence/vercel-provenance.json"
  node "$driver/observe.mjs" https://programming-concept-visualizer.vercel.app "$evidence" "$sha" "$tree" > "$evidence/browser.log" 2>&1
  exit
fi
[[ $mode == candidate ]]
git -C "$candidate" init --quiet
git -C "$candidate" remote add origin "https://github.com/$GITHUB_REPOSITORY.git"
git -C "$candidate" fetch --quiet --depth=1 origin "$sha"
git -C "$candidate" switch --quiet --detach "$sha"
[[ $(git -C "$candidate" rev-parse HEAD^{tree}) == "$tree" ]]
(cd "$candidate" && npm ci --include=dev) > "$evidence/npm-ci.log" 2>&1
(cd "$candidate" && NEXT_TELEMETRY_DISABLED=1 node node_modules/next/dist/bin/next build) > "$evidence/next-build.log" 2>&1
(cd "$candidate" && exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3133) > "$evidence/next.log" 2>&1 &
server_pid=$!
ready=0
for _ in {1..25}; do
  if curl --silent --fail --max-time 6 http://127.0.0.1:3133/ -o /dev/null; then ready=1; break; fi
  kill -0 "$server_pid"
  sleep 2
done
[[ $ready == 1 ]]
if ! command -v xdotool >/dev/null || ! command -v import >/dev/null; then
  (sudo apt-get update && sudo apt-get install --no-install-recommends -y xdotool xvfb xauth imagemagick) > "$evidence/zoom-install.log" 2>&1
fi
browser_status=0
BROWSER_NATIVE_ZOOM=1 xvfb-run -a -s '-screen 0 1600x1050x24' node "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence" "$sha" "$tree" > "$evidence/browser.log" 2>&1 || browser_status=$?

mutant="$root/mutant"
mkdir -p "$mutant"
git -C "$candidate" archive HEAD | tar -x -C "$mutant"
ln -s "$candidate/node_modules" "$mutant/node_modules"
node - "$mutant/components/landing/LearningPaths.tsx" <<'NODE'
const fs = require('node:fs');
const path = process.argv[2];
const before = fs.readFileSync(path, 'utf8');
const after = before.replace('/languages/html?concept=fetch', '/skills/deploying-a-website?concept=publish');
if (before === after) throw new Error('No mutation applied');
fs.writeFileSync(path, after);
NODE
set +e
(cd "$mutant" && node node_modules/jest/bin/jest.js --runInBand tests/unit/LandingPage.test.tsx -t 'switches to a focused web-request path') > "$evidence/mutation.log" 2>&1
mutation_status=$?
set -e
printf 'browser=%s mutation=%s\n' "$browser_status" "$mutation_status" > "$evidence/observation-exits.txt"
git -C "$candidate" diff --quiet HEAD --
[[ $browser_status == 0 && $mutation_status == 1 ]]
grep -q 'concept=fetch' "$evidence/mutation.log"
grep -q 'concept=publish' "$evidence/mutation.log"
