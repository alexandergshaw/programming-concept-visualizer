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
sudo apt-get -o Dir::Etc::sourcelist=/etc/apt/sources.list.d/ubuntu.sources -o Dir::Etc::sourceparts=- update -qq > "$evidence/zoom-install.log" 2>&1
sudo apt-get -o Dir::Etc::sourcelist=/etc/apt/sources.list.d/ubuntu.sources -o Dir::Etc::sourceparts=- install -y -qq xdotool imagemagick openbox tesseract-ocr scrot >> "$evidence/zoom-install.log" 2>&1

export PAPER_SOURCE_ROOT="$root/candidate"
export PAPER_NATIVE_ZOOM=1
if [[ -f $driver/cases.txt ]]; then export PAPER_CASES=$(cat "$driver/cases.txt"); fi
mkdir -p "$evidence/candidate" "$evidence/baseline" "$evidence/mutation-mono" "$evidence/mutation-brush"

browser=0
xvfb-run -a -s '-screen 0 1600x1050x24' bash -c 'openbox >/dev/null 2>&1 & exec node "$@"' _ \
  "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence/candidate" "$candidate" "$tree" > "$evidence/candidate.log" 2>&1 || browser=$?
baseline_exit=0
PAPER_MODE=baseline PAPER_CASES=theme-state,reflow node "$driver/observe.mjs" http://127.0.0.1:3134 "$evidence/baseline" "$baseline" "$baseline_tree" > "$evidence/baseline.log" 2>&1 || baseline_exit=$?
printf 'browser=%s\nbaseline=%s\n' "$browser" "$baseline_exit" > "$evidence/exits.txt"
baseline_gate=1
if [[ $baseline_exit == 1 ]] && node --input-type=module -e 'import fs from "node:fs"; const report=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); const t=report.cases.find(row=>row.id==="theme-state"); const r=report.cases.find(row=>row.id==="reflow"); if(report.mode!=="baseline" || report.cases.length!==2 || t?.baselineOutcome!=="expected-red-missing-calligraphy" || t.status!=="failed" || t.calligraphyOptions!==0 || r?.status!=="passed")process.exit(1);' "$evidence/baseline/paper-observations.json"; then
  baseline_gate=0
fi

mutate() {
  local mode=$1 dirname=$2 source=$3 substitute=$4 requested=$5
  local assets="$root/candidate/.next/static/css" asset before after status=0
  asset=$(grep -rlF -- "$source" "$assets" | sed -n '1p')
  [[ -f $asset ]]
  cp "$asset" "$root/mutation.css"
  before=$(sha256sum "$asset" | cut -d' ' -f1)
  node --input-type=module -e 'import fs from "node:fs"; const [p,a,b]=process.argv.slice(1); const s=fs.readFileSync(p,"utf8"); if(s.split(a).length<2)throw Error("Missing exact built CSS rule"); fs.writeFileSync(p,s.replaceAll(a,b))' "$asset" "$source" "$substitute"
  after=$(sha256sum "$asset" | cut -d' ' -f1)
  PAPER_MODE="$mode" PAPER_CASES="$requested" PAPER_FLAT_SCENARIO=heading node "$driver/observe.mjs" http://127.0.0.1:3133 "$evidence/$dirname" "$candidate" "$tree" > "$evidence/$dirname.log" 2>&1 || status=$?
  cp "$root/mutation.css" "$asset"
  test "$before" = "$(sha256sum "$asset" | cut -d' ' -f1)"
  printf '%s=%s original=%s mutated=%s\n' "$mode" "$status" "$before" "$after" >> "$evidence/exits.txt"
  [[ $status == 1 && $before != "$after" ]] && node --input-type=module -e 'import fs from "node:fs"; const report=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); if(!report.cases.some(entry=>entry.mutationOutcome==="detected"))process.exit(1);' "$evidence/$dirname/paper-observations.json"
}

mono=$(grep -rhEo 'font-variation-settings:[^;}]*MONO[^;}]+' "$root/candidate/.next/static/css" | sed -n '1p')
proportional=$(node --input-type=module -e 'const original=process.argv[1]; const changed=original.replace(/(MONO["\x27])\s+1\b/, "$1 0"); if(changed===original)throw Error("Expected true fixed-width axis in built CSS"); process.stdout.write(changed)' "$mono")
mono_gate=0
mutate proportional-mutation mutation-mono "$mono" "$proportional" code || mono_gate=$?
brush_gate=0
mutate flat-mutation mutation-brush '--calligraphy-entrance:write-in' '--calligraphy-entrance:none' brush || brush_gate=$?
git -C "$root/candidate" diff --quiet HEAD --
[[ $browser == 0 && $baseline_gate == 0 && $mono_gate == 0 && $brush_gate == 0 ]]
