#!/usr/bin/env bash
set -euo pipefail
umask 077

root=/opt/visualizer-loop
scratch_dir=$(cd -- "$(dirname -- "$0")" && pwd -P)
node="$root/node/bin/node"
remote="https://github.com/$GITHUB_REPOSITORY.git"
mail_root="$root/mail"
public_root="$root/public"
owner_public="$scratch_dir/owner.public.pem"
run_key="$GITHUB_RUN_ID.$GITHUB_RUN_ATTEMPT"
export GIT_NO_REPLACE_OBJECTS=1

[[ ${VISUALIZER_CANDIDATE:-} =~ ^[0-9a-f]{40}$ ]]
[[ ${GITHUB_REF:-} == "$VISUALIZER_DRIVER_REF" && $GITHUB_EVENT_NAME == push ]]
[[ $run_key =~ ^[0-9]+\.[0-9]+$ ]]

seal_checkpoint() {
  local stage=$1
  local plain="$mail_root/$stage.tar.gz"
  tar -C "$root" -czf "$plain" state exchange candidate/dispatch-artifacts
  "$node" "$scratch_dir/mailbox.mjs" seal "$mail_root/runner.private.pem" "$owner_public" \
    "$run_key:$stage:out" "$plain" "$public_root/$stage.sealed.json"
  rm -f -- "$plain"
}

receive() {
  local stage=$1
  local mail_file=".qa-mail/$run_key/$stage.sealed.json"
  local until_time=$((SECONDS + 3300))
  local bytes_oid oid blob_size
  while (( SECONDS < until_time )); do
    # Fetch public Git data only. Never check out later commits or execute their contents.
    if git -C "$GITHUB_WORKSPACE" fetch --quiet --no-tags --depth=1 "$remote" "$VISUALIZER_DRIVER_REF"; then
      oid=$(git -C "$GITHUB_WORKSPACE" rev-parse FETCH_HEAD)
      if bytes_oid=$(git -C "$GITHUB_WORKSPACE" rev-parse --verify "$oid:$mail_file" 2>/dev/null); then
        [[ $(git -C "$GITHUB_WORKSPACE" cat-file -t "$bytes_oid") == blob ]]
        blob_size=$(git -C "$GITHUB_WORKSPACE" cat-file -s "$bytes_oid")
        [[ $blob_size =~ ^[0-9]+$ ]] && (( blob_size <= 34 * 1024 * 1024 ))
        git -C "$GITHUB_WORKSPACE" cat-file blob "$bytes_oid" > "$mail_root/$stage.in.sealed.json"
        "$node" "$scratch_dir/mailbox.mjs" open "$mail_root/runner.private.pem" "$owner_public" \
          "$run_key:$stage:in" "$mail_root/$stage.in.sealed.json" "$mail_root/$stage.in.json"
        return
      fi
    fi
    sleep 20
  done
  echo "No authenticated $stage mailbox batch arrived before the deadline" >&2
  return 1
}

case "${1:-}" in
  bootstrap)
    sudo install -d -m 700 -o "$(id -u)" -g "$(id -g)" "$root"
    mkdir -p "$root/node" "$root/home" "$root/candidate" "$root/exchange" "$mail_root" "$public_root"
    # Copy the distribution selected by setup-node so its absolute executable is stable.
    selected_node=$(readlink -f "$(command -v node)")
    node_bin=$(dirname -- "$selected_node")
    node_root=$(dirname -- "$node_bin")
    cp -a -- "$node_root/." "$root/node/"
    export PATH="$root/node/bin:/usr/bin:/bin"
    [[ $("$node" --version) == "v$VISUALIZER_NODE_VERSION" ]]
    git -C "$root/candidate" init --quiet
    git -C "$root/candidate" remote add origin "$remote"
    git -C "$root/candidate" -c core.autocrlf=false fetch --quiet --depth=1 origin "$VISUALIZER_CANDIDATE"
    git -C "$root/candidate" -c core.autocrlf=false switch --quiet --detach "$VISUALIZER_CANDIDATE"
    if ! ( cd "$root/candidate" && env -i HOME="$root/home" PATH="$PATH" LANG=C.UTF-8 NODE_ENV=production npm ci --include=dev ) > "$root/exchange/npm-ci.log" 2>&1; then
      echo 'Candidate dependency installation failed' >&2
      exit 1
    fi
    "$node" "$scratch_dir/mailbox.mjs" keys "$mail_root/runner"
    cp -- "$mail_root/runner.public.pem" "$public_root/runner.public.pem"
    "$node" "$scratch_dir/controller.mjs" bootstrap
    seal_checkpoint bootstrap
    ;;
  stage)
    stage=${2:-}
    case "$stage" in
      replay|admit|gates|pre-observe|pre-observe-record|pre-observe-review|pre-observe-second-record|pre-observe-second-review|report|report-record|report-review|report-second-record|report-second-review|report-accept|postdeploy|postdeploy-observe-review|postdeploy-observe-accept|verify-record|verify-review|whole-change-record|whole-change-review|final-record|final-review|delivery|terminal ) ;;
      *) exit 2 ;;
    esac
    if [[ $stage == delivery ]]; then
      # Fetch before invoking the product guard. Keep HEAD on the candidate SHA.
      receive "$stage"
      git -C "$root/candidate" fetch --quiet --unshallow origin main
    elif [[ $stage == terminal ]]; then
      receive "$stage"
      git -C "$root/candidate" fetch --quiet origin main
      git -c core.autocrlf=false clone --quiet --no-checkout --single-branch --branch main "$remote" "$root/proof"
      git -C "$root/proof" -c core.autocrlf=false switch --quiet --detach "$VISUALIZER_CANDIDATE"
    else
      receive "$stage"
    fi
    status=0
    if [[ $stage == restore ]]; then
      "$node" "$scratch_dir/rehydrate.mjs" "$mail_root/$stage.in.json" "$scratch_dir/rehydrate-candidate.mjs" > "$root/exchange/$stage-controller.log" 2>&1 || status=$?
    else
      "$node" "$scratch_dir/controller.mjs" accept "$stage" "$mail_root/$stage.in.json" > "$root/exchange/$stage-controller.log" 2>&1 || status=$?
    fi
    printf 'Authenticated stage %s finished with status %s\n' "$stage" "$status"
    seal_checkpoint "$stage"
    exit "$status"
    ;;
  *) exit 2 ;;
esac
