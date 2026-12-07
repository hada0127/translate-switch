#!/bin/bash
# macOS /bin/bash 3.2. One native message per process.
HOST_VERSION=1.0.0
CLAUDE_MODEL=haiku # Fast models chosen by a 2026-12-07 20-line latency/format benchmark.
CODEX_MODEL=gpt-6.1-terra
TIMEOUT_SEC=90
VERSION_TIMEOUT_SEC=10
MAX_OUT=716800

umask 077
exec 2>/dev/null
DIR="$(cd "$(dirname "$0")" && pwd)" || exit 0
TMPROOT="$DIR/tmp"
LOG="$DIR/host.log"
mkdir -p "$TMPROOT" || exit 0
find "$TMPROOT" -mindepth 1 -maxdepth 1 -mmin +60 -exec rm -rf {} +
ENGINE=-
WORK=""
CPID=""
READER=""
DISCONNECTED=0

log() { printf '%s %s %s %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$ENGINE" "$1" "$2" >> "$LOG"; chmod 600 "$LOG"; }
send() {
  [ "$DISCONNECTED" -eq 0 ] || return
  local n=${#1}
  printf "$(printf '\\%03o\\%03o\\%03o\\%03o' $((n & 255)) $(((n >> 8) & 255)) $(((n >> 16) & 255)) $(((n >> 24) & 255)))"
  printf '%s' "$1"
}
stop_cli() {
  local i=0
  if [ -n "$CPID" ]; then
    if kill -0 -- -"$CPID"; then
      kill -TERM -- -"$CPID"
      while [ "$i" -lt 5 ] && kill -0 -- -"$CPID"; do sleep 1; i=$((i + 1)); done
      kill -KILL -- -"$CPID"
    fi
    wait "$CPID"
    CPID=""
  fi
}
cleanup() {
  stop_cli
  if [ -n "$READER" ]; then
    kill -0 "$READER" || DISCONNECTED=1
    kill "$READER"; wait "$READER"; READER=""
  fi
  if [ -n "$WORK" ]; then rm -rf "$WORK"; WORK=""; fi
}
trap cleanup EXIT
trap 'exit 143' TERM HUP PIPE
fail() {
  # Terminate descendants and remove sensitive temporary files before replying.
  cleanup
  log "$2" "$1"
  send "{\"v\":1,\"ok\":false,\"engine\":\"$ENGINE\",\"kind\":\"$1\",\"code\":$2}"
  exit 0
}
WORK=$(mktemp -d "$TMPROOT/req.XXXXXX") || exit 0
# macOS head buffers past 4 bytes and discards the body on a pipe.
# Read exactly four single bytes, also accepting a fragmented header.
set -- $(dd bs=1 count=4 2>/dev/null | od -An -tu1)
[ "$#" -eq 4 ] || { log -1 badFrame; exit 0; }
LEN=$(( $1 + ($2 << 8) + ($3 << 16) + ($4 << 24) ))
[ "$LEN" -gt 0 ] && [ "$LEN" -le 1048576 ] || { log -1 badLength; exit 0; }
head -c "$LEN" > "$WORK/req.json"
[ "$(wc -c < "$WORK/req.json")" -eq "$LEN" ] || { log -1 badFrame; exit 0; }
PRE=$(head -c 64 "$WORK/req.json")
RE='^\{"engine":"(claude|codex|probe)","timeoutSec":([0-9]{1,3})([,}])'
[[ $PRE =~ $RE ]] || { log -1 badRequest; exit 0; }
ENGINE=${BASH_REMATCH[1]}
TO=$((10#${BASH_REMATCH[2]}))
[ "$TO" -gt 0 ] || { log -1 badRequest; exit 0; }
[ "$TO" -le "$TIMEOUT_SEC" ] || TO=$TIMEOUT_SEC

# Preserve stdin explicitly: bash otherwise gives async commands /dev/null.
exec 3<&0
cat <&3 >/dev/null &
READER=$!
exec 3<&-

UNSET=(-u ANTHROPIC_API_KEY -u CLAUDE_CONFIG_DIR -u CLAUDE_CODE_PLUGIN_DIRS)
for v in $(compgen -e); do
  case "$v" in CLAUDE_CODE_*|ORCA_*) UNSET+=(-u "$v");; esac
done
NEWPATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
CLAUDE=""
CODEX=""
# Data only, never source/eval a paths file.
if [ -f "$DIR/cli-paths.env" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in CLAUDE=*) CLAUDE=${line#CLAUDE=};; CODEX=*) CODEX=${line#CODEX=};; esac
  done < "$DIR/cli-paths.env"
fi
find_cli() {
  local stored="$1" name="$2" candidate
  case "$stored" in /*) if [ -f "$stored" ] && [ -x "$stored" ]; then printf '%s' "$stored"; return; fi;; esac
  for candidate in "$HOME/.local/bin/$name" "/opt/homebrew/bin/$name" "/usr/local/bin/$name"; do
    if [ -f "$candidate" ] && [ -x "$candidate" ]; then printf '%s' "$candidate"; return; fi
  done
}
CLAUDE=$(find_cli "$CLAUDE" claude)
CODEX=$(find_cli "$CODEX" codex)

# Every invocation gets its own process group, including version probes.
start_cli() {
  set -m
  ( cd "$WORK" && exec env "${UNSET[@]}" PATH="$NEWPATH" "$@" < "$WORK/prompt.txt" > "$WORK/out.raw" 2> "$WORK/err.txt" ) &
  CPID=$!
  set +m
}
monitor() {
  local start=$SECONDS limit="$1"
  TIMED=0
  while :; do
    if ! kill -0 "$READER"; then log -1 disconnect; exit 0; fi
    kill -0 "$CPID" || break
    if [ $((SECONDS - start)) -ge "$limit" ]; then TIMED=1; return 124; fi
    sleep 1
  done
  wait "$CPID"
}

if [ "$ENGINE" = probe ]; then
  : > "$WORK/prompt.txt"
  INFO='os=darwin'
  for name in claude codex; do
    if [ "$name" = claude ]; then BIN=$CLAUDE; else BIN=$CODEX; fi
    VERSION=""
    if [ -n "$BIN" ]; then
      start_cli "$BIN" --version
      if monitor "$VERSION_TIMEOUT_SEC"; then
        # One bounded line; version stdout is the only CLI output allowed in probe.
        VERSION=$(head -c 1024 "$WORK/out.raw" | tr '\r\n' '  ')
      fi
      stop_cli
    fi
    INFO="$INFO
$name=$BIN
${name}Version=$VERSION"
  done
  B64=$(printf '%s\n' "$INFO" | base64 | tr -d '\r\n')
  cleanup
  log 0 ok
  send "{\"v\":1,\"ok\":true,\"engine\":\"probe\",\"host\":\"$HOST_VERSION\",\"infoB64\":\"$B64\"}"
  exit 0
fi
if [ "$ENGINE" = claude ]; then BIN=$CLAUDE; else BIN=$CODEX; fi
[ -n "$BIN" ] || fail noCli -1
{ printf '%s\n' 'The following JSON request has a "prompt" field containing your instructions and data. Follow only that field.'; cat "$WORK/req.json"; printf '\n'; } > "$WORK/prompt.txt"
if [ "$ENGINE" = claude ]; then
  ARGS=(-p --tools "" --setting-sources "" --strict-mcp-config --mcp-config '{"mcpServers":{}}' --disable-slash-commands --no-session-persistence --output-format json --model "$CLAUDE_MODEL")
  OUTF="$WORK/out.raw"
else
  ARGS=(exec --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config --ignore-rules --disable code_mode_host --disable shell_tool --disable unified_exec --disable apps --disable plugins --disable hooks -m "$CODEX_MODEL" -o "$WORK/out.txt" -)
  OUTF="$WORK/out.txt"
fi
start_cli "$BIN" "${ARGS[@]}"
monitor "$TO"
CODE=$?
[ "$TIMED" -eq 0 ] || fail timeout -1
stop_cli
LOGIN_PATTERN='not logged in|no_credential|please run /login|login required'
if [ "$ENGINE" = claude ]; then
  if grep -Eqi '"api_error"[[:space:]]*:[[:space:]]*"no_credential"' "$OUTF" ||
    { grep -Eqi '"is_error"[[:space:]]*:[[:space:]]*true' "$OUTF" && grep -Eqi "$LOGIN_PATTERN" "$OUTF"; }; then
    fail notLoggedIn "$CODE"
  fi
fi
if [ "$CODE" -ne 0 ]; then
  if grep -Eqi "$LOGIN_PATTERN" "$WORK/err.txt"; then fail notLoggedIn "$CODE"; fi
  if [ "$ENGINE" = codex ] && grep -Eqi '(^|[^[:digit:]])401([^[:digit:]]|$)|unauthorized|missing bearer or basic authentication' "$WORK/err.txt"; then fail notLoggedIn "$CODE"; fi
  fail cliError "$CODE"
fi
[ -f "$OUTF" ] || fail cliError "$CODE"
[ "$(wc -c < "$OUTF")" -le "$MAX_OUT" ] || fail tooLarge "$CODE"
B64=$(base64 < "$OUTF" | tr -d '\r\n')
cleanup
log "$CODE" ok
send "{\"v\":1,\"ok\":true,\"engine\":\"$ENGINE\",\"code\":$CODE,\"stdoutB64\":\"$B64\"}"
