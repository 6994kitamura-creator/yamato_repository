#!/usr/bin/env python3
"""claims/*.md のフロントマターから index.json と分析サマリを生成（仮置きRAG用）。"""
import json, re, glob, os
from collections import Counter, defaultdict

BASE = os.path.dirname(os.path.abspath(__file__))
CLAIMS = os.path.join(BASE, "claims")

def parse_front(text):
    m = re.search(r"^---\n(.*?)\n---", text, re.S)
    if not m: return {}
    fm = {}
    for line in m.group(1).splitlines():
        if ":" not in line: continue
        k, v = line.split(":", 1)
        k = k.strip(); v = v.strip()
        if v.startswith("[") and v.endswith("]"):
            items = re.findall(r'"([^"]*)"', v)
            if not items and v != "[]":
                items = [x.strip() for x in v[1:-1].split(",") if x.strip()]
            fm[k] = items
        elif v == "null" or v == "":
            fm[k] = None
        else:
            fm[k] = v.strip().strip('"')
    return fm

records = []
for path in sorted(glob.glob(os.path.join(CLAIMS, "*.md"))):
    with open(path, encoding="utf-8") as f:
        fm = parse_front(f.read())
    fm["_md"] = os.path.relpath(path, BASE)
    records.append(fm)

# index.json
idx_fields = ["id","_md","customer","product_name","film_construction","defect_category",
              "defect_subtype","cause_category","action_patterns","occurrence_cause_summary",
              "process_date","report_date","extraction","duplicate_of","source_file"]
index = [{k: r.get(k) for k in idx_fields} for r in records]
with open(os.path.join(BASE, "index.json"), "w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, indent=2)

# 集計
total = len(records)
uniques = [r for r in records if not r.get("duplicate_of")]
dups = [r for r in records if r.get("duplicate_of")]
low = [r for r in records if r.get("extraction") == "low"]
cat = Counter(r.get("defect_category") for r in uniques)
cause = Counter(r.get("cause_category") for r in uniques)
ap = Counter()
for r in uniques:
    for a in (r.get("action_patterns") or []):
        ap[a] += 1
cat_cause = defaultdict(Counter)
for r in uniques:
    cat_cause[r.get("defect_category")][r.get("cause_category")] += 1

def table(counter, header):
    lines = [f"| {header} | 件数 |", "|---|---|"]
    for k, v in counter.most_common():
        lines.append(f"| {k} | {v} |")
    return "\n".join(lines)

out = []
out.append("---\ntitle: クレーム報告書RAG 分析サマリ（仮置き）\nstatus: draft\nlast_updated: 2026-05-29\n---\n")
out.append("# クレーム報告書RAG 分析サマリ\n")
out.append(f"- 総md件数: **{total}**（ユニーク {len(uniques)} / 版違い・重複 {len(dups)}）")
out.append(f"- 抽出失敗(extraction: low): **{len(low)}** 件 … " + ", ".join(r["id"] for r in low))
out.append("\n## 不良カテゴリ分布（ユニークのみ）\n" + table(cat, "不良カテゴリ"))
out.append("\n## 発生原因区分の分布（ユニークのみ）\n" + table(cause, "cause_category"))
out.append("\n## 対策パターンの実分布（ユニーク・複数カウント）★未解決論点の回答\n" + table(ap, "対策パターン"))
out.append("\n## 不良カテゴリ × 発生原因 クロス")
out.append("| 不良カテゴリ＼原因 | " + " | ".join(c for c,_ in cause.most_common()) + " |")
out.append("|---|" + "---|"*len(cause))
for c,_ in cat.most_common():
    row = [c] + [str(cat_cause[c].get(cc,0)) for cc,_ in cause.most_common()]
    out.append("| " + " | ".join(row) + " |")
out.append("\n## 版違い・重複（duplicate_of）")
for r in dups:
    out.append(f"- {r['id']} → 主 {r['duplicate_of']}（{r.get('product_name')}）")
with open(os.path.join(BASE, "_logs", "analysis-summary.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(out) + "\n")

print(f"index.json: {len(index)}件")
print(f"ユニーク {len(uniques)} / 重複 {len(dups)} / low {len(low)}")
print("--- 不良カテゴリ ---"); [print(f"  {k}: {v}") for k,v in cat.most_common()]
print("--- 発生原因 ---"); [print(f"  {k}: {v}") for k,v in cause.most_common()]
print("--- 対策パターン ---"); [print(f"  {k}: {v}") for k,v in ap.most_common()]
