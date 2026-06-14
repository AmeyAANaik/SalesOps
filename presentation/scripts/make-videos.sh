#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# make-videos.sh — Records all four SalesOps presentation HTML files, adds
# voice narration (macOS `say`), and exports final MP4s to demo-video/.
#
# Requirements: node + playwright (already installed), ffmpeg, macOS `say`
# Run from project root:  bash presentation/scripts/make-videos.sh
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PRES_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
PROJECT_DIR="$(cd "$PRES_DIR/.." && pwd)"
OUT_DIR="$PROJECT_DIR/demo-video"
TMP_DIR="$PROJECT_DIR/.video-tmp"

VOICE="Samantha"
RATE=158           # words per minute — professional narration pace
FFMPEG="ffmpeg"
NODE="node"

mkdir -p "$OUT_DIR" "$TMP_DIR"

echo ""
echo "══════════════════════════════════════════════════"
echo "  SalesOps — Video Generation Pipeline"
echo "══════════════════════════════════════════════════"
echo "  Output dir : $OUT_DIR"
echo "  Temp dir   : $TMP_DIR"
echo "  Voice      : $VOICE @ ${RATE} WPM"
echo ""

# ─── Helper: generate a single AIFF from text, pad/trim to exact ms ──────────
gen_audio_segment() {
  local TEXT="$1"
  local TARGET_MS="$2"
  local OUT_WAV="$3"
  local TMP_AIFF="$TMP_DIR/_seg_raw.aiff"
  local TMP_WAV="$TMP_DIR/_seg_raw.wav"

  say -v "$VOICE" -r "$RATE" "$TEXT" -o "$TMP_AIFF"
  $FFMPEG -y -loglevel error -i "$TMP_AIFF" -ar 44100 -ac 2 "$TMP_WAV"

  # Get actual audio duration in milliseconds
  local ACTUAL_MS
  ACTUAL_MS=$(ffprobe -v error -show_entries format=duration \
    -of default=noprint_wrappers=1:nokey=1 "$TMP_WAV" | \
    awk '{printf "%d", $1 * 1000}')

  if [ "$ACTUAL_MS" -lt "$TARGET_MS" ]; then
    # Pad with silence to reach target duration
    local PAD_MS=$(( TARGET_MS - ACTUAL_MS ))
    local PAD_S
    PAD_S=$(awk "BEGIN {printf \"%.4f\", $PAD_MS / 1000}")
    $FFMPEG -y -loglevel error \
      -i "$TMP_WAV" \
      -f lavfi -t "$PAD_S" -i anullsrc=r=44100:cl=stereo \
      -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1" \
      "$OUT_WAV"
  elif [ "$ACTUAL_MS" -gt "$TARGET_MS" ]; then
    # Trim to target duration
    local TRIM_S
    TRIM_S=$(awk "BEGIN {printf \"%.4f\", $TARGET_MS / 1000}")
    $FFMPEG -y -loglevel error \
      -i "$TMP_WAV" -t "$TRIM_S" \
      "$OUT_WAV"
  else
    cp "$TMP_WAV" "$OUT_WAV"
  fi
}

# ─── Helper: concatenate WAV files listed in a text file ─────────────────────
concat_audio() {
  local LIST_FILE="$1"
  local OUT_WAV="$2"
  $FFMPEG -y -loglevel error \
    -f concat -safe 0 -i "$LIST_FILE" \
    -ar 44100 -ac 2 \
    "$OUT_WAV"
}

# ─── Helper: combine silent video + audio → final MP4 ────────────────────────
combine() {
  local VIDEO_WEBM="$1"
  local AUDIO_WAV="$2"
  local OUT_MP4="$3"
  $FFMPEG -y -loglevel error \
    -i "$VIDEO_WEBM" \
    -i "$AUDIO_WAV" \
    -c:v libx264 -preset fast -crf 20 \
    -c:a aac -b:a 128k \
    -map 0:v:0 -map 1:a:0 \
    -shortest \
    "$OUT_MP4"
  echo "  ✓ $OUT_MP4"
}

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO DEFINITIONS  (file, total_ms, output_name, scene_ms[], scene_text[])
# ─────────────────────────────────────────────────────────────────────────────

process_video() {
  local VID_ID="$1"
  local HTML_FILE="$2"
  local TOTAL_MS="$3"
  local OUTPUT_NAME="$4"
  shift 4
  # Remaining args: alternating ms text ms text …
  # We'll receive them as a JSON-like string via a helper below.
  # (Bash arrays are passed as separate positional params: ms1 text1 ms2 text2 …)

  local WEBM="$TMP_DIR/${VID_ID}-raw.webm"
  local AUDIO_WAV="$TMP_DIR/${VID_ID}-narration.wav"
  local CONCAT_LIST="$TMP_DIR/${VID_ID}-concat.txt"
  local FINAL_MP4="$OUT_DIR/${OUTPUT_NAME}.mp4"

  echo "▶  $VID_ID — recording animation …"
  $NODE "$SCRIPT_DIR/record.js" \
    "$PRES_DIR/$HTML_FILE" \
    "$WEBM" \
    "$TOTAL_MS"

  echo "   generating narration audio …"
  > "$CONCAT_LIST"
  local IDX=0
  while [ $# -ge 2 ]; do
    local SEG_MS="$1"
    local SEG_TEXT="$2"
    shift 2
    local SEG_WAV="$TMP_DIR/${VID_ID}_seg${IDX}.wav"
    gen_audio_segment "$SEG_TEXT" "$SEG_MS" "$SEG_WAV"
    echo "file '$SEG_WAV'" >> "$CONCAT_LIST"
    IDX=$(( IDX + 1 ))
  done

  echo "   concatenating audio segments …"
  concat_audio "$CONCAT_LIST" "$AUDIO_WAV"

  echo "   combining video + audio → MP4 …"
  combine "$WEBM" "$AUDIO_WAV" "$FINAL_MP4"
}

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO 1 — The Problem  (6 scenes, 57 s)
# ─────────────────────────────────────────────────────────────────────────────
process_video "video1" "video1-problem.html" 57000 "video1-problem" \
  6000  "In FMCG distribution, the last mile is broken. Here is the real story." \
  9500  "Problem one — Beat plans. Salesmen still receive their daily routes on paper or WhatsApp. No digital record, no accountability, and plans that arrive late, or not at all." \
  9500  "Problem two — Order booking. Every order is a phone call. Items get lost, duplicated, mis-keyed. Wrong quantities, missed schemes — a twenty three percent error rate bleeding revenue daily." \
  10000 "Problem three — Collections. Cash is tracked in physical notebooks and reconciled days later in Tally or Excel. The result: disputes, missing entries, and a three day cash flow lag." \
  11000 "Problem four — Brand headquarters is flying blind. Reports take three to five days to arrive. By the time data reaches decision makers, the market has already moved. Strategy is built on stale information." \
  11000 "The total cost? Twelve lakhs in revenue lost every month. A twenty three percent order error rate. Four day reporting delays. And thirty eight percent of collections end in disputes. There has to be a better way."

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO 2 — The Solution  (6 scenes, 58.5 s)
# ─────────────────────────────────────────────────────────────────────────────
process_video "video2" "video2-solution.html" 58500 "video2-solution" \
  7000  "Introducing SalesOps — the intelligent FMCG field sales platform connecting salesmen, distributors, and brand headquarters in real time." \
  9500  "Solution one — Digital beat plans, auto-assigned every morning. GPS-tagged check-ins create full accountability. Every outlet visit is logged, every gap is visible, in real time." \
  10000 "Solution two — Digital order booking. Salesmen tap, not talk. Schemes auto-apply, prices are locked, and the distributor sees the order the instant it is confirmed. Error rate: near zero." \
  10000 "Solution three — Collections go digital. Every payment is recorded and synced to the distributor dashboard in real time. Outstanding tracking, instant receipts, zero disputes." \
  11000 "Solution four — Brand headquarters gets full three-sixty visibility. Beat coverage, orders, collections, outlet visits — all live, always on. No more waiting for Monday's report." \
  11000 "The transformation: from paper beat plans to digital and auto-assigned. From phone orders to instant confirmation. From physical ledgers to live reconciliation. From chaos to clarity — SalesOps."

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO 3 — Feature Overview  (8 scenes, 83 s)
# ─────────────────────────────────────────────────────────────────────────────
process_video "video3" "video3-features.html" 83000 "video3-features" \
  7000  "SalesOps — Intelligent Distribution Management for FMCG Field Sales. One platform, three roles, real-time data everywhere." \
  10000 "The problem: salesmen have no system, distributors are flying blind, and admin has zero visibility. The result — twelve lakhs in revenue lost monthly, twenty three percent order errors, and four to five day reporting delays." \
  10000 "The solution: one connected platform. SalesOps links the salesman, distributor, admin, and live analytics — all in real time, with full audit trails." \
  11000 "For the salesman, every step of the field day is digital. Morning beat plan, outlet check-in with GPS, digital order booking with auto-applied schemes, collection recording, and an auto-generated end-of-day report." \
  11000 "For the distributor, orders flow from approval to invoice to dispatch — fully digital. Outstanding collections are tracked by ageing buckets with automatic credit block alerts when dues cross sixty days." \
  11000 "For admin, a complete command centre. SKU master, outlet master, territory management, scheme configuration, and approval workflows — with full audit trails and override controls." \
  11000 "Analytics for every role: target versus achievement, outlet coverage, and SKU performance reports. Plus AI-powered insights for shelf visibility, demand signals, ordering recommendations, and coverage gap detection." \
  12000 "The impact: forty percent fewer missed outlet visits, ten times faster order processing, eight hours saved per week on manual reporting — and zero WhatsApp messages for beat coordination. SalesOps — from field chaos to digital clarity."

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO 4 — Salesman Comparison  (7 scenes, 74 s)
# ─────────────────────────────────────────────────────────────────────────────
process_video "video4" "video4-comparison.html" 74000 "video4-comparison" \
  7000  "A salesman's day — before and after SalesOps. Six pain points, transformed step by step." \
  11000 "Step one — Morning beat plan. Before: the salesman wakes up to forty-seven unread messages in a distributor group, wrong addresses, and twenty minutes wasted finding the right information. After: the app opens, today's eight outlets are already pinned on a map. Start day in under thirty seconds." \
  11000 "Step two — Reaching the outlet. Before: the salesman arrives with no idea about outstanding dues, credit limits, or order history, and must call the distributor for basic information. After: a GPS check-in instantly shows the full outlet profile — credit limit, outstanding balance, last order date, and an AI shelf recommendation." \
  11000 "Step three — Booking the order. Before: a fifteen to twenty minute phone call per outlet, no scheme information, and the distributor must manually re-enter everything into Tally. After: three to five minutes on the app, schemes auto-apply, and the order lands in the distributor's inbox instantly." \
  11000 "Step four — Collecting payments. Before: cash in pocket, noted in a diary, reconciled the next day — with disputes on thirty-eight percent of collections. After: enter amount, select cash, cheque, or UPI — a digital receipt is generated and synced to the distributor in real time." \
  11000 "Step five — End of day report. Before: forty-five minutes typing a summary on WhatsApp at nine PM, with data buried in chat forever. After: two taps auto-compile the full day — outlets visited, orders placed, collections, and SKU gaps — sent automatically to the distributor." \
  12000 "The transformation: twenty-five minutes saved on beat planning every morning. Four times faster order booking. Thirty-eight percent reduction in collection disputes. And one hour saved on end-of-day reporting. SalesOps — one app does it all."

# ─────────────────────────────────────────────────────────────────────────────
echo ""
echo "══════════════════════════════════════════════════"
echo "  All videos complete!"
ls -lh "$OUT_DIR"/*.mp4
echo "══════════════════════════════════════════════════"
echo ""
