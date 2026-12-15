#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $GITHUB_REF == refs/heads/verify-visualizer-ci-signed-browser ]]
root="$RUNNER_TEMP/seasonal-browser"
driver="$GITHUB_WORKSPACE/.ci-production"
evidence="$root/evidence"
read -r candidate tree baseline baseline_tree mode < "$driver/target.txt"
for sha in "$candidate" "$tree" "$baseline" "$baseline_tree"; do [[ $sha =~ ^[0-9a-f]{40}$ ]]; done
mkdir -p "$evidence" "$root/public"
node "$driver/mailbox.mjs" keys "$root/runner"
cp "$root/runner.public.pem" "$root/public/runner.public.pem"
finish() {
  status=$?
  trap - EXIT
  for pid in ${baseline_pid:-} ${candidate_pid:-}; do kill "$pid" 2>/dev/null || true; done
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
  node "$driver/observe.mjs" https://programming-concept-visualizer.vercel.app "$evidence" "$candidate" "$tree" > "$evidence/browser.log" 2>&1
  exit
fi
[[ $mode == candidate ]]

check_out() {
  local directory=$1 sha=$2 expected_tree=$3
  mkdir -p "$directory"
  git -C "$directory" init --quiet
  git -C "$directory" remote add origin "https://github.com/$GITHUB_REPOSITORY.git"
  git -C "$directory" fetch --quiet --depth=1 origin "$sha"
  git -C "$directory" -c core.autocrlf=false switch --quiet --detach "$sha"
  test "$(git -C "$directory" rev-parse HEAD^{tree})" = "$expected_tree"
  git -C "$directory" diff --quiet HEAD --
}

check_out "$root/candidate" "$candidate" "$tree"
check_out "$root/baseline" "$baseline" "$baseline_tree"
(cd "$root/candidate" && npm ci) > "$evidence/npm-ci.log" 2>&1
ln -s "$root/candidate/node_modules" "$root/baseline/node_modules"
export NEXT_TELEMETRY_DISABLED=1
(cd "$root/candidate" && node node_modules/next/dist/bin/next build) > "$evidence/candidate-build.log" 2>&1
(cd "$root/baseline" && node node_modules/next/dist/bin/next build) > "$evidence/baseline-build.log" 2>&1
(cd "$root/candidate" && exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3133) > "$evidence/candidate-server.log" 2>&1 &
candidate_pid=$!
(cd "$root/baseline" && exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3134) > "$evidence/baseline-server.log" 2>&1 &
baseline_pid=$!
for port in 3133 3134; do
  for _ in $(seq 1 90); do
    if curl -fsS "http://127.0.0.1:$port/" >/dev/null 2>&1; then break; fi
    sleep 1
  done
  curl -fsS "http://127.0.0.1:$port/" >/dev/null
done
sudo apt-get update -qq > "$evidence/zoom-install.log" 2>&1
sudo apt-get install -y -qq xdotool imagemagick >> "$evidence/zoom-install.log" 2>&1

export BROWSER_NATIVE_ZOOM=1
export BROWSER_BASELINE_URL=http://127.0.0.1:3134
export BROWSER_BASELINE_SHA="$baseline"
if [[ -f $driver/cases.txt ]]; then export SEASONAL_CASES=$(cat "$driver/cases.txt"); fi
browser=0
xvfb-run -a -s '-screen 0 1536x960x24' node "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence" "$candidate" "$tree" > "$evidence/browser.log" 2>&1 || browser=$?
still_dismiss=0
if [[ -f $driver/static-dismiss.mjs ]]; then
  node "$driver/static-dismiss.mjs" http://127.0.0.1:3133 "$evidence" "$candidate" "$tree" > "$evidence/static-dismiss.log" 2>&1 || still_dismiss=$?
fi

mutation() {
  local file=$1 old=$2 replacement=$3 suite=$4 name=$5 log=$6 result=0
  cp "$file" "$root/mutation-source"
  node --input-type=module -e 'import fs from "node:fs"; const [p,a,b]=process.argv.slice(1); const s=fs.readFileSync(p,"utf8"); if(s.split(a).length!==2)throw Error("Unexpected mutant location"); fs.writeFileSync(p,s.replace(a,b))' "$file" "$old" "$replacement"
  (cd "$root/candidate" && node node_modules/jest/bin/jest --runInBand "$suite" -t "$name") > "$evidence/$log" 2>&1 || result=$?
  cp "$root/mutation-source" "$file"
  printf '%s=%s\n' "$log" "$result" >> "$evidence/exits.txt"
  [[ $result == 1 ]] && grep -q '●' "$evidence/$log"
}

printf 'browser=%s\nstill_dismiss=%s\n' "$browser" "$still_dismiss" > "$evidence/exits.txt"
mutation "$root/candidate/components/seasonal/season.ts" "hemisphere === 'south' ? 6 : 0" "hemisphere === 'south' ? 0 : 0" \
  tests/unit/seasonal/seasonalCalendar.test.ts 'calendar' 'mutation-southern.log'
mutation "$root/candidate/components/seasonal/preferences.ts" "() => save(ACKNOWLEDGED, '1')" "() => undefined" \
  tests/unit/seasonal/seasonalAppearance.test.tsx 'dismiss' 'mutation-dismiss.log'
git -C "$root/candidate" diff --quiet HEAD --
[[ $browser == 0 && $still_dismiss == 0 ]]
