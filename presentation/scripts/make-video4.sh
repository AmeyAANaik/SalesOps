#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
TMP_DIR="$PROJECT_DIR/.video-tmp"
OUT_DIR="$PROJECT_DIR/demo-video"
VOICE="Samantha"
RATE=158

mkdir -p "$TMP_DIR" "$OUT_DIR"

gen_audio_segment() {
  local TEXT="$1"
  local TARGET_MS="$2"
  local OUT_WAV="$3"
  local TMP_AIFF="$TMP_DIR/_seg_raw.aiff"
  local TMP_WAV="$TMP_DIR/_seg_raw.wav"

  say -v "$VOICE" -r "$RATE" "$TEXT" -o "$TMP_AIFF"
  ffmpeg -y -loglevel error -i "$TMP_AIFF" -ar 44100 -ac 2 "$TMP_WAV"

  local ACTUAL_MS
  ACTUAL_MS=$(ffprobe -v error -show_entries format=duration \
    -of default=noprint_wrappers=1:nokey=1 "$TMP_WAV" | \
    awk '{printf "%d", $1 * 1000}')

  if [ "$ACTUAL_MS" -lt "$TARGET_MS" ]; then
    local PAD_MS=$(( TARGET_MS - ACTUAL_MS ))
    local PAD_S
    PAD_S=$(awk "BEGIN {printf \"%.4f\", $PAD_MS / 1000}")
    ffmpeg -y -loglevel error \
      -i "$TMP_WAV" \
      -f lavfi -t "$PAD_S" -i "anullsrc=r=44100:cl=stereo" \
      -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1" \
      "$OUT_WAV"
  elif [ "$ACTUAL_MS" -gt "$TARGET_MS" ]; then
    local TRIM_S
    TRIM_S=$(awk "BEGIN {printf \"%.4f\", $TARGET_MS / 1000}")
    ffmpeg -y -loglevel error -i "$TMP_WAV" -t "$TRIM_S" "$OUT_WAV"
  else
    cp "$TMP_WAV" "$OUT_WAV"
  fi
}

echo "▶  video4 — recording animation …"
node "$SCRIPT_DIR/record.js" \
  "$PROJECT_DIR/presentation/video4-comparison.html" \
  "$TMP_DIR/video4-raw.webm" \
  74000

echo "   generating narration audio …"
CONCAT_LIST="$TMP_DIR/video4-concat.txt"
> "$CONCAT_LIST"

gen_audio_segment \
  "A salesman's day — before and after SalesOps. Six pain points, transformed step by step." \
  7000 "$TMP_DIR/video4_seg0.wav"
echo "file '$TMP_DIR/video4_seg0.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "Step one — Morning beat plan. Before: the salesman wakes up to forty-seven unread messages in a distributor group, wrong addresses, and twenty minutes wasted finding the right information. After: the app opens, today's eight outlets are already pinned on a map. Start day in under thirty seconds." \
  11000 "$TMP_DIR/video4_seg1.wav"
echo "file '$TMP_DIR/video4_seg1.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "Step two — Reaching the outlet. Before: the salesman arrives with no idea about outstanding dues, credit limits, or order history, and must call the distributor for basic information. After: a GPS check-in instantly shows the full outlet profile — credit limit, outstanding balance, last order date, and an AI shelf recommendation." \
  11000 "$TMP_DIR/video4_seg2.wav"
echo "file '$TMP_DIR/video4_seg2.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "Step three — Booking the order. Before: a fifteen to twenty minute phone call per outlet, no scheme information, and the distributor must manually re-enter everything into Tally. After: three to five minutes on the app, schemes auto-apply, and the order lands in the distributor inbox instantly." \
  11000 "$TMP_DIR/video4_seg3.wav"
echo "file '$TMP_DIR/video4_seg3.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "Step four — Collecting payments. Before: cash in pocket, noted in a diary, reconciled the next day — with disputes on thirty-eight percent of collections. After: enter amount, select cash, cheque, or UPI — a digital receipt is generated and synced to the distributor in real time." \
  11000 "$TMP_DIR/video4_seg4.wav"
echo "file '$TMP_DIR/video4_seg4.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "Step five — End of day report. Before: forty-five minutes typing a summary on WhatsApp at nine PM, with data buried in chat forever. After: two taps auto-compile the full day — outlets visited, orders placed, collections, and SKU gaps — sent automatically to the distributor." \
  11000 "$TMP_DIR/video4_seg5.wav"
echo "file '$TMP_DIR/video4_seg5.wav'" >> "$CONCAT_LIST"

gen_audio_segment \
  "The transformation: twenty-five minutes saved on beat planning every morning. Four times faster order booking. Thirty-eight percent reduction in collection disputes. And one hour saved on end-of-day reporting. SalesOps — one app does it all." \
  12000 "$TMP_DIR/video4_seg6.wav"
echo "file '$TMP_DIR/video4_seg6.wav'" >> "$CONCAT_LIST"

echo "   concatenating audio segments …"
ffmpeg -y -loglevel error \
  -f concat -safe 0 -i "$CONCAT_LIST" \
  -ar 44100 -ac 2 \
  "$TMP_DIR/video4-narration.wav"

echo "   combining video + audio → MP4 …"
ffmpeg -y -loglevel error \
  -i "$TMP_DIR/video4-raw.webm" \
  -i "$TMP_DIR/video4-narration.wav" \
  -c:v libx264 -preset fast -crf 20 \
  -c:a aac -b:a 128k \
  -map 0:v:0 -map 1:a:0 \
  -shortest \
  "$OUT_DIR/video4-comparison.mp4"

echo "  ✓ $OUT_DIR/video4-comparison.mp4"
DUR=$(ffprobe -v error -show_entries format=duration \
  -of default=noprint_wrappers=1:nokey=1 "$OUT_DIR/video4-comparison.mp4" | awk '{printf "%.1f", $1}')
SIZE=$(ls -lh "$OUT_DIR/video4-comparison.mp4" | awk '{print $5}')
echo "  Duration: ${DUR}s  Size: ${SIZE}"
