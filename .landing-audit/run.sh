#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $GITHUB_REF == refs/heads/verify-visualizer-landing-goals ]]
driver="$GITHUB_WORKSPACE/.landing-audit"
root="$RUNNER_TEMP/site-audit"
mkdir -p "$root/evidence" "$root/public"
node "$driver/mailbox.mjs" keys "$root/runner"
cp "$root/runner.public.pem" "$root/public/runner.public.pem"
finish() {
  status=$?
  trap - EXIT
  printf '%s\n' "$status" > "$root/evidence/runner-exit.txt"
  tar -C "$root/evidence" -czf "$root/audit.tar.gz" .
  node "$driver/mailbox.mjs" seal "$root/runner.private.pem" "$driver/owner.public.pem" "$GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT:audit:out" "$root/audit.tar.gz" "$root/public/audit.sealed.json"
  exit "$status"
}
trap finish EXIT
npm install --prefix "$root/playwright" --no-save playwright@1.58.2 > "$root/evidence/install.log" 2>&1
PLAYWRIGHT_PACKAGE="$root/playwright/node_modules/playwright/package.json" \
  node "$driver/site-audit.mjs" https://programming-concept-visualizer.vercel.app "$root/evidence" > "$root/evidence/audit.log" 2>&1
