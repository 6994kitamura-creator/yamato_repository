#!/usr/bin/env python3
"""クレーム調査支援ワークスペース — プロトタイプ（Claude Code上で実行）
報告依頼書(dict)を入力 → ①分類 ②類似事例検索(RAG) ③調査タスク ④ヒアリングリスト ⑤対策候補 を出力。
RAG母体: index.json（claims/*.md のフロントマター）。
"""
import json, re, os, sys
from collections import Counter

BASE = os.path.dirname(os.path.abspath(__file__))
INDEX = json.load(open(os.path.join(BASE, "index.json"), encoding="utf-8"))

# ---- 不良カテゴリ別 調査タスクテンプレート（_CONTEXT.md準拠） ----
TASK_TEMPLATES = {
    "異物混入": ["返却サンプル・現品確認", "異物の種類/色/形状/大きさを記録・写真", "加工日報・製品カード・検品記録を確認",
              "当日機長・助手へ聞き取り", "機械周辺/乾燥ボックス内の清掃・残留物を確認", "前後加工品への波及可能性を確認", "全数検品要否を判断"],
    "シワ":   ["返却サンプル・現品で発生位置を確認", "加工日報の張力・速度・パウダー量を確認", "巻き締まり/エージング影響を確認",
              "当日機長へ聞き取り", "前後ロットの同現象有無を確認"],
    "ラミ剥離・浮き": ["返却サンプル・現品確認", "接着剤(塗布量/配合/ノリ切れ)を確認", "圧胴/メタリング/スムージングロールの状態確認",
                 "加工日報・エージング条件を確認", "当日機長へ聞き取り", "波及範囲(同条件/同機械)を確認"],
    "継ぎ・申し送り漏れ": ["製品カードと前工程カードの照合", "インライン検査の継ぎ記録を確認", "申し送り・引継ぎ経緯を聞き取り", "波及(同ロット/前後)を確認"],
    "硬化不良": ["返却サンプル・端面ベタつき確認", "接着剤配合比/撹拌/供給装置を確認", "エージング時間・温度を確認", "当日機長へ聞き取り"],
    "_default": ["返却サンプル・現品確認", "加工日報・製品カード・検品記録を確認", "当日機長・助手へ聞き取り", "波及範囲を確認", "全数検品要否を判断"],
}
HEARING_TEMPLATES = {
    "異物混入": ["当日の加工で異常(停止/段取り替え/原反切替)はあったか", "機械周辺・乾燥ボックス内に残留物や一時貼付物はなかったか",
              "清掃は手順通り行ったか/残留はなかったか", "検品機で検知の有無、検知後の処置は", "前後加工品で同種異物のリスクは"],
    "_default": ["当日の加工で異常はあったか", "設定・原反取り違えはなかったか", "検品での違和感・処置は", "前後加工品のリスクは"],
}

def tok_construction(s):
    if not s: return set()
    return set(t for t in re.split(r"[/／#＃\s]+", s) if t and not t.isdigit())

def keywords(s):
    if not s: return set()
    return set(re.findall(r"[ぁ-んァ-ヶ一-龠A-Za-z]{2,}", s))

def score(rec, q):
    if rec.get("duplicate_of"):  # 版違いは代表のみ
        return -1
    s = 0.0; why = []
    if rec.get("defect_category") == q["defect_category"]:
        s += 3; why.append("同一カテゴリ")
    ov = tok_construction(rec.get("film_construction")) & q["_constr"]
    if ov: s += 2*len(ov); why.append(f"構成一致:{'/'.join(sorted(ov))}")
    kw = (keywords(rec.get("defect_subtype")) | keywords(rec.get("occurrence_cause_summary"))) & q["_kw"]
    if kw: s += 1*len(kw); why.append(f"現象語:{'/'.join(sorted(kw))}")
    if rec.get("customer") and q.get("customer") and rec["customer"] == q["customer"]:
        s += 1; why.append("同一顧客")
    return s, why

def run(q, topn=8):
    q["_constr"] = tok_construction(q.get("film_construction"))
    q["_kw"] = keywords(q.get("defect_content"))
    scored = []
    for r in INDEX:
        res = score(r, q)
        if res == -1: continue
        sc, why = res
        if sc > 0: scored.append((sc, why, r))
    scored.sort(key=lambda x: -x[0])
    top = scored[:topn]

    cat = q["defect_category"]
    print("="*78)
    print(f"【入力：クレーム報告依頼書】 {q.get('customer')} / {q.get('product_name')}")
    print(f"  構成: {q.get('film_construction')}")
    print(f"  不良内容: {q.get('defect_content')}")
    print("="*78)
    print(f"\n■ ① 不良カテゴリ分類 → 『{cat}』")

    print(f"\n■ ② 類似事例（RAG / 上位{len(top)}件・版違い除外）")
    for sc, why, r in top:
        print(f"  [{r['id']}] 類似度{sc:>4.0f}  {r.get('defect_subtype')}")
        print(f"        原因区分: {r.get('cause_category')} / 対策: {', '.join(r.get('action_patterns') or [])}")
        print(f"        理由: {', '.join(why)}  ({r.get('customer')} / {r.get('product_name')})")

    print(f"\n■ ③ 調査タスク（カテゴリ別テンプレート）")
    for t in TASK_TEMPLATES.get(cat, TASK_TEMPLATES["_default"]):
        print(f"  □ {t}")

    print(f"\n■ ④ ヒアリングリスト（機長向け）")
    for i, h in enumerate(HEARING_TEMPLATES.get(cat, HEARING_TEMPLATES["_default"]), 1):
        print(f"  {i}. {h}")

    print(f"\n■ ⑤ 対策候補（類似事例の対策パターン頻度から）")
    ap = Counter()
    for _, _, r in top:
        for a in (r.get("action_patterns") or []): ap[a] += 1
    for a, c in ap.most_common(5):
        print(f"  ・{a}  （類似{c}件で採用）")
    causes = Counter(r.get("cause_category") for _,_,r in top)
    print(f"\n■ 原因仮説の方向性（類似事例の原因区分）: " +
          ", ".join(f"{k}×{v}" for k,v in causes.most_common()))
    print("="*78)

# ---- サンプル入力（新規クレームを想定）----
SAMPLE = {
    "customer": "日新シール工業株式会社",
    "product_name": "巻取（焼菓子外装）",
    "film_construction": "PET#12//AL7μ//LL-MTNST#60",
    "defect_category": "異物混入",
    "defect_content": "製品にシール状（粘着ラベルのような）異物が混入。混入経路が不明。サンプル返却あり、全数検品要望あり。",
}

if __name__ == "__main__":
    run(SAMPLE)
