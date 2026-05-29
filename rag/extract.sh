#!/usr/bin/env bash
# クレーム報告書(.doc/.docx)をプレーンテキストに再抽出する（コーパス再ビルドの第1段）。
# 第2段（テキスト→構造化md）は LLM が _CONTEXT.md のスキーマに沿って実施する（決定論スクリプトではない）。
#
#   使い方:  ./extract.sh [SOURCE_DIR]   (既定: ./source)
#   要件:    macOS の textutil（.doc/.docx → txt）
set -euo pipefail
cd "$(dirname "$0")"
SRC="${1:-./source}"
OUT="_staging"
MAN="$OUT/manifest.tsv"

if [ ! -d "$SRC" ]; then
  echo "エラー: ソースフォルダが見つかりません: $SRC" >&2
  echo "→ 顧客の報告書(.doc/.docx)を $SRC に配置してから再実行してください。" >&2
  exit 1
fi
mkdir -p "$OUT"
: > "$MAN"
i=0
find "$SRC" -type f \( -iname '*.doc' -o -iname '*.docx' \) -print0 | while IFS= read -r -d '' f; do
  i=$((i+1)); n=$(printf '%03d' "$i")
  if textutil -convert txt -stdout "$f" 2>/dev/null > "$OUT/$n.txt"; then
    printf '%s\t%s\t%s\n' "$n" "$(wc -m < "$OUT/$n.txt" | tr -d ' ')" "$f" >> "$MAN"
  fi
done
echo "抽出完了: $(ls "$OUT"/*.txt 2>/dev/null | wc -l | tr -d ' ') ファイル → $OUT/"
echo "次: _staging/*.txt と _CONTEXT.md を LLM に渡して claims/*.md を生成 → python3 build_index.py"
