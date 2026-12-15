#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $GITHUB_REF == refs/heads/verify-visualizer-paper-modes ]]
root="$RUNNER_TEMP/paper-browser"
driver="$GITHUB_WORKSPACE/.paper-browser"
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
  local run_key="$GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT"
  if (( $(stat -c %s "$root/browser.tar.gz") <= 24 * 1024 * 1024 )); then
    node "$driver/mailbox.mjs" seal "$root/runner.private.pem" "$driver/owner.public.pem" "$run_key:browser:out" "$root/browser.tar.gz" "$root/public/browser.sealed.json"
  else
    split --bytes=18M --numeric-suffixes=0 --suffix-length=3 "$root/browser.tar.gz" "$root/chunk-"
    local chunk name
    for chunk in "$root"/chunk-*; do
      name=$(basename "$chunk")
      node "$driver/mailbox.mjs" seal "$root/runner.private.pem" "$driver/owner.public.pem" "$run_key:browser:$name" "$chunk" "$root/public/$name.sealed.json"
    done
    (cd "$root" && sha256sum browser.tar.gz chunk-*) > "$root/browser.index"
    node "$driver/mailbox.mjs" seal "$root/runner.private.pem" "$driver/owner.public.pem" "$run_key:browser:index" "$root/browser.index" "$root/public/browser.index.sealed.json"
  fi
  exit "$status"
}
trap finish EXIT
npm install --prefix "$root/playwright" --no-save playwright@1.58.2 > "$evidence/playwright-install.log" 2>&1
export PLAYWRIGHT_PACKAGE="$root/playwright/node_modules/playwright/package.json"
google-chrome --version > "$evidence/chrome-version.txt"
if [[ $mode == production ]]; then
  export PAPER_MODE=production
  export ART_CASES=ink-1440,ink-320,ink-reduced,season-winter-reduced,season-winter-cold,season-winter-exit,season-interaction
  cp "$driver/vercel-provenance.json" "$evidence/vercel-provenance.json"
  sha256sum "$driver/observe.mjs" > "$evidence/fixture.sha256"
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
sha256sum "$driver/observe.mjs" > "$evidence/fixture.sha256"
node "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence" "$candidate" "$tree" http://127.0.0.1:3134 > "$evidence/browser.log" 2>&1
kill "$candidate_pid"
wait "$candidate_pid" || true
node "$driver/mutate-lettering.mjs" "$root/candidate/.next/static/css" "$evidence/mutation.json"
(cd "$root/candidate" && exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3133) > "$evidence/mutation-server.log" 2>&1 &
candidate_pid=$!
for _ in $(seq 1 90); do
  if curl -fsS http://127.0.0.1:3133/ >/dev/null 2>&1; then break; fi
  sleep 1
done
mutation_status=0
ART_CASES=ink-1440 node "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence/mutation" "$candidate" "$tree" > "$evidence/mutation.log" 2>&1 || mutation_status=$?
printf '%s\n' "$mutation_status" > "$evidence/mutation-exit.txt"
test "$mutation_status" = 1
node --input-type=module -e 'import fs from "node:fs"; const x = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); if (x.cases.length !== 1 || !JSON.stringify(x.cases[0]).includes("Heading image clip did not progress through three computed reveal states")) process.exit(1);' "$evidence/mutation/art-observations.json"
