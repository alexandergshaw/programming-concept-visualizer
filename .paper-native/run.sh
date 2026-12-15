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
if [[ $mode == production ]]; then
  export PAPER_MODE=production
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
(cd "$root/candidate" && npm ci) > "$evidence/npm-ci.log" 2>&1
export NEXT_TELEMETRY_DISABLED=1
(cd "$root/candidate" && node node_modules/next/dist/bin/next build) > "$evidence/candidate-build.log" 2>&1
(cd "$root/candidate" && exec node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3133) > "$evidence/candidate-server.log" 2>&1 &
candidate_pid=$!
for port in 3133; do
  for _ in $(seq 1 90); do
    if curl -fsS "http://127.0.0.1:$port/" >/dev/null 2>&1; then break; fi
    sleep 1
  done
  curl -fsS "http://127.0.0.1:$port/" >/dev/null
done
sudo apt-get update -qq > "$evidence/zoom-install.log" 2>&1
sudo apt-get install -y -qq xdotool imagemagick openbox tesseract-ocr scrot >> "$evidence/zoom-install.log" 2>&1

export PAPER_SOURCE_ROOT="$root/candidate"
export PAPER_NATIVE_ZOOM=1
export PAPER_CASES=native-zoom
mkdir -p "$evidence/candidate"
xvfb-run -a -s '-screen 0 1600x1050x24' bash -c 'openbox >/dev/null 2>&1 & exec node "$@"' _ \
  "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence/candidate" "$candidate" "$tree" > "$evidence/candidate.log" 2>&1
git -C "$root/candidate" diff --quiet HEAD --
