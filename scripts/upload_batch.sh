#!/usr/bin/env bash
# Upload rendered stings to GDrive bccpublic/Stings (link-public).
# Idempotent: if a file with the same name exists in the folder, it's replaced (new revision) rather than duplicated.
set -u
set -o pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/out"
LOG="$OUT_DIR/upload.log"
FOLDER_ID="1kb2EnR6LEgmO4bk4C0A6nFYHz89aytiO"  # BCC 2026 / bccpublic / Stings

: > "$LOG"
ts() { date -u +"%Y-%m-%dT%H:%M:%SZ"; }
log() { printf "[%s] %s\n" "$(ts)" "$*" | tee -a "$LOG"; }

declare -A UPLOADED
declare -i n_ok=0 n_fail=0

log "upload start → folder $FOLDER_ID (bccpublic/Stings)"

# gws prepends "Using keyring backend: keyring" only on first call per shell session.
# Robust parser: keep only from first '{' or '[' onward.
gws_json() {
  gws "$@" 2>/dev/null | sed -n '/^[{[]/,$p'
}

# Pre-fetch existing files in folder to allow update-in-place (same fileId → preserves share link).
existing_json=$(gws_json drive files list --params "{\"q\":\"'$FOLDER_ID' in parents and trashed=false\",\"pageSize\":200,\"fields\":\"files(id,name)\",\"supportsAllDrives\":true,\"includeItemsFromAllDrives\":true}" --format json)

# Build name → id map.
while IFS=$'\t' read -r f_name f_id; do
  [[ -z "$f_name" ]] && continue
  UPLOADED["$f_name"]="$f_id"
done < <(echo "$existing_json" | jq -r '.files[]? | [.name, .id] | @tsv')

shopt -s nullglob
# Optional args: specific filenames to upload (basename or full path). No args = all.
if (( $# > 0 )); then
  files=()
  for arg in "$@"; do
    [[ "$arg" == /* ]] && files+=("$arg") || files+=("$OUT_DIR/$(basename "$arg")")
  done
else
  files=("$OUT_DIR"/sting_*.mp4)
fi

for f in "${files[@]}"; do
  name=$(basename "$f")
  size=$(du -h "$f" | cut -f1)
  if [[ -n "${UPLOADED[$name]:-}" ]]; then
    file_id="${UPLOADED[$name]}"
    log "UPDATE $name ($size) → $file_id"
    res=$(gws_json drive files update --params "{\"fileId\":\"$file_id\",\"supportsAllDrives\":true,\"fields\":\"id,name,webViewLink,size\"}" --upload "$f" --upload-content-type "video/mp4" --format json)
  else
    log "UPLOAD $name ($size)"
    res=$(gws_json drive files create --params "{\"supportsAllDrives\":true,\"fields\":\"id,name,webViewLink,size\"}" --json "{\"name\":\"$name\",\"parents\":[\"$FOLDER_ID\"],\"mimeType\":\"video/mp4\"}" --upload "$f" --upload-content-type "video/mp4" --format json)
  fi
  link=$(echo "$res" | jq -r '.webViewLink // empty')
  if [[ -n "$link" ]]; then
    log "OK     $name → $link"
    n_ok+=1
  else
    log "FAIL   $name — no webViewLink in response: $res"
    n_fail+=1
  fi
done

log "upload end: ok=$n_ok fail=$n_fail"
log "folder: https://drive.google.com/drive/folders/$FOLDER_ID"
