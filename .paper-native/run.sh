#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $GITHUB_REF == refs/heads/verify-visualizer-paper-native ]]
root="$RUNNER_TEMP/paper-browser"
driver="$GITHUB_WORKSPACE/.paper-native"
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
export PAPER_SOURCE_ROOT="$root/candidate"
export PAPER_BASELINE_ROOT="$root/baseline"
cp "$driver/target.txt" "$evidence/target.txt"
(cd "$driver" && sha256sum observe-coexistence.mjs observe-geometry.mjs observe-owner-insets.mjs observe-python-first-run.mjs run.sh) > "$evidence/fixtures.txt"
status=0
for suite in coexistence geometry owner-insets python-first-run; do
  mkdir -p "$evidence/$suite"
  result=0
  args=(http://127.0.0.1:3133 "$evidence/$suite" "$candidate" "$tree")
  if [[ $suite == geometry || $suite == owner-insets ]]; then
    args=(http://127.0.0.1:3133 http://127.0.0.1:3134 "$evidence/$suite" "$candidate" "$tree" "$baseline" "$baseline_tree")
  fi
  node "$driver/observe-$suite.mjs" "${args[@]}" > "$evidence/$suite.log" 2>&1 || result=$?
  printf "%s\n" "$result" > "$evidence/$suite/exit.txt"
  if (( result != 0 )); then status=1; fi
done
exit "$status"
