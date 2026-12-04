#!/bin/bash
# Downloaded as one assembled file; requires only macOS built-in tools.
set -e
umask 077
DIR="$HOME/Library/Application Support/TranslateSwitch"
MANIFEST="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.translateswitch.cli.json"
if [ "${1:-}" = --uninstall ]; then
  rm -f "$MANIFEST"
  rm -rf "$DIR"
  printf '%s\n' 'Translate Switch CLI host removed.'
  exit 0
fi
[ "$#" -eq 0 ] || { printf '%s\n' 'Usage: bash installer.sh [--uninstall]' >&2; exit 1; }
EXT_IDS='__EXT_IDS__'
ORIGINS=""
for id in $(printf '%s' "$EXT_IDS" | tr -d '[]"[:space:]' | tr ',' ' '); do
  [ "${#id}" -eq 32 ] || exit 1
  case "$id" in *[!a-p]*) exit 1;; esac
  [ -z "$ORIGINS" ] || ORIGINS="$ORIGINS,"
  ORIGINS="$ORIGINS\"chrome-extension://$id/\""
done
[ -n "$ORIGINS" ] || exit 1
mkdir -p "$DIR/tmp" "$(dirname "$MANIFEST")"
chmod 700 "$DIR" "$DIR/tmp"
STAGE=$(mktemp -d "$DIR/tmp/install.XXXXXX")
trap 'rm -rf "$STAGE"' EXIT
cat > "$STAGE/host.sh" <<'__TS_HOST_EOF__'
__HOST_PAYLOAD__
__TS_HOST_EOF__
chmod 755 "$STAGE/host.sh"
mv -f "$STAGE/host.sh" "$DIR/host.sh"
for name in claude codex; do
  bin=$(command -v "$name" || true)
  case "$bin" in /*) ;; *) bin="";; esac
  if [ "$name" = claude ]; then printf 'CLAUDE=%s\n' "$bin"; else printf 'CODEX=%s\n' "$bin"; fi
done > "$STAGE/cli-paths.env"
mv -f "$STAGE/cli-paths.env" "$DIR/cli-paths.env"
touch "$DIR/host.log"
chmod 600 "$DIR/host.log" "$DIR/cli-paths.env"
# JSON string escaping for the absolute host path (including spaces/quotes).
HOST_PATH="$DIR/host.sh"
HOST_PATH=${HOST_PATH//\\/\\\\}
HOST_PATH=${HOST_PATH//\"/\\\"}
HOST_PATH=${HOST_PATH//$'\n'/\\n}
HOST_PATH=${HOST_PATH//$'\r'/\\r}
HOST_PATH=${HOST_PATH//$'\t'/\\t}
cat > "$STAGE/manifest.json" <<EOF_MANIFEST
{"name":"com.translateswitch.cli","description":"Translate Switch CLI host","path":"$HOST_PATH","type":"stdio","allowed_origins":[$ORIGINS]}
EOF_MANIFEST
# Stage on the destination filesystem for atomic replacement.
MANIFEST_TMP=$(mktemp "$(dirname "$MANIFEST")/.translateswitch.XXXXXX")
trap 'rm -rf "$STAGE"; rm -f "$MANIFEST_TMP"' EXIT
cat "$STAGE/manifest.json" > "$MANIFEST_TMP"
mv -f "$MANIFEST_TMP" "$MANIFEST"

# Keep stdin open through the response, without a sleeper or extra runtime.
mkfifo "$STAGE/input"
exec 3<> "$STAGE/input"
/bin/bash "$DIR/host.sh" < "$STAGE/input" > "$STAGE/response" 3>&- &
HOST_PID=$!
REQUEST='{"engine":"probe","timeoutSec":60}'
printf "$(printf '\\%03o\\000\\000\\000' "${#REQUEST}")%s" "$REQUEST" >&3
wait "$HOST_PID"
exec 3>&-
INFO=$(tail -c +5 "$STAGE/response" | sed -n 's/.*"infoB64":"\([^"]*\)".*/\1/p')
[ -n "$INFO" ] || { printf '%s\n' 'Host installed; probe returned no response.' >&2; exit 1; }
printf '%s\n' 'Translate Switch CLI host installed (Chrome).'
printf '%s' "$INFO" | base64 -D
