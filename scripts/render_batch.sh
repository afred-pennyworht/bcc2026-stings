#!/usr/bin/env bash
# Batch render BCC2026 stings from data/slots.json.
# Skips slots with render_status != "renderable". Logs per-slot result. Continues on individual failure.
set -u
set -o pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$ROOT/.." && pwd)"
SLOTS="$REPO/data/slots.json"
OUT_DIR="$ROOT/out"
LOG="$OUT_DIR/render.log"
PROPS_DIR="$(mktemp -d)"

mkdir -p "$OUT_DIR"
# Preserve prior log on resume — archive then start fresh.
if [[ -s "$LOG" ]]; then
  mv "$LOG" "${LOG}.$(date -u +%Y%m%dT%H%M%SZ).bak"
fi
: > "$LOG"

ts() { date -u +"%Y-%m-%dT%H:%M:%SZ"; }
log() { printf "[%s] %s\n" "$(ts)" "$*" | tee -a "$LOG"; }

log "batch render start"
log "slots source: $SLOTS"
log "props tmp:    $PROPS_DIR"
log "output dir:   $OUT_DIR"

declare -i n_total=0 n_render=0 n_ok=0 n_fail=0 n_skip=0

mapfile -t SLOT_IDS < <(jq -r '.slots[].slot_id' "$SLOTS")

for slot_id in "${SLOT_IDS[@]}"; do
  n_total+=1
  slot=$(jq --arg id "$slot_id" '.slots[] | select(.slot_id == $id)' "$SLOTS")
  status=$(echo "$slot" | jq -r '.render_status')
  slot_type=$(echo "$slot" | jq -r '.slot_type')

  if [[ "$status" != "renderable" ]]; then
    reason=$(echo "$slot" | jq -r '.skip_reason // "n/a"')
    log "SKIP   $slot_id ($status) — $reason"
    n_skip+=1
    continue
  fi

  case "$slot_type" in
    charla)  comp_id="StingCharlaVa" ;;
    panel)   comp_id="StingPanel"    ;;
    keynote) comp_id="StingKeynote"  ;;
    *)
      log "FAIL   $slot_id — unknown slot_type '$slot_type'"
      n_fail+=1
      continue
      ;;
  esac

  # Panel grid only supports n2..n5. Hard guard.
  if [[ "$slot_type" == "panel" ]]; then
    count=$(echo "$slot" | jq '.speakers | length')
    if (( count < 2 || count > 5 )); then
      log "FAIL   $slot_id — panel grid only supports 2-5 speakers, got $count"
      n_fail+=1
      continue
    fi
  fi

  props_file="$PROPS_DIR/${slot_id}.json"
  # Strip metadata-only fields the SlotData type doesn't expect.
  echo "$slot" | jq '{slot_id, slot_type, slot_time, slot_day, talk_title, speakers: (.speakers | map({name, photo_path, role}))}' > "$props_file"

  out_file="$OUT_DIR/sting_${slot_id}.mp4"
  if [[ -s "$out_file" ]]; then
    log "ALREADY $slot_id — $(du -h "$out_file" | cut -f1) (skip; delete file to re-render)"
    n_ok+=1
    continue
  fi
  log "RENDER $slot_id ($comp_id) → $out_file"
  n_render+=1

  if (cd "$ROOT" && npx remotion render src/index.ts "$comp_id" "$out_file" --props="$props_file" --log=error 2>&1 | tee -a "$LOG"); then
    if [[ -s "$out_file" ]]; then
      size=$(du -h "$out_file" | cut -f1)
      log "OK     $slot_id — $size"
      n_ok+=1
    else
      log "FAIL   $slot_id — output file missing or empty"
      n_fail+=1
    fi
  else
    log "FAIL   $slot_id — remotion render exited non-zero"
    n_fail+=1
  fi
done

log "batch render end"
log "summary: total=$n_total renderable=$n_render ok=$n_ok fail=$n_fail skipped=$n_skip"
