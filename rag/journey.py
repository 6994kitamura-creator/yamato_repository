#!/usr/bin/env python3
"""クレーム調査支援ワークスペース — ユーザージャーニー再現スクリプト（エンドツーエンド）

報告依頼書の着信から、AIによる分類・類似事例提示・調査タスク/ヒアリングリスト生成、
品質保証部の調査入力・原因確定・対策確定、最後のクレーム報告書ドラフト生成までを
1コマンドで再現する。RAG母体は index.json（claims/*.md 由来）。

  実行:  python3 journey.py

SCENARIO を書き換えれば別のクレームで再現できる（prototype.py の検索ロジックを共用）。
"""
import prototype as P  # 検索ロジック・テンプレートを共用（prototype.py は __main__ ガード済み）
from collections import Counter

# ============================================================================
# シナリオ定義（このフォルダだけで再現可能。値を変えれば別ケースを回せる）
# ============================================================================
SCENARIO = {
    "claim": {  # 【受付】クレーム報告依頼書
        "customer": "日新シール工業株式会社",
        "product_name": "巻取（焼菓子外装）",
        "film_construction": "PET#12//AL7μ//LL-MTNST#60",
        "defect_category": "異物混入",
        "defect_content": "製品にシール状（粘着ラベルのような）異物が混入。混入経路が不明。サンプル返却あり、全数検品要望あり。",
    },
    # 【🟢調査入力】品質保証部が現場調査で得た事実（人の入力を再現）
    "investigation": "返却サンプルに粘着面を確認。当日は前加工の原反切替があり、機械周辺・乾燥ボックス内に切れ端／一時貼付物の残留が確認された。検品機は巻芯付近の未検査部のため未検知。",
    "occurrence_cause": "当日、前加工の原反切替時に生じた粘着部を含む切れ端、もしくは機械周辺の一時貼付物が乾燥ボックス内に残留し、本製品の加工中にラミネート層間へ巻き込まれ混入したものと判断。",
    "outflow_cause": "混入箇所が検品機の未検査部（巻芯付近）にあたり検知できず、目視確認でも見逃して流出に至った。",
    # 【🟢対策確定】品質保証部が採用した対策
    "action_prevent": "機械周辺で使用する一時貼付テープ・シール類を番号管理とし、貼付位置・使用数・回収数を記録、作業後に残数確認を行う。",
    "action_outflow": "検品機の未検査部である巻芯付近を重点的に目視確認する。",
    "report_date": "2026年5月29日",
    "sender": "大和産業株式会社　品質保証部",
}

LINE = "=" * 78

def scene(n, title):
    print(f"\n{LINE}\n【シーン{n}】{title}\n{LINE}")

def retrieve(claim, topn=8):
    q = dict(claim)
    q["_constr"] = P.tok_construction(q.get("film_construction"))
    q["_kw"] = P.keywords(q.get("defect_content"))
    scored = []
    for r in P.INDEX:
        res = P.score(r, q)
        if res == -1:
            continue
        sc, why = res
        if sc > 0:
            scored.append((sc, why, r))
    scored.sort(key=lambda x: -x[0])
    return scored[:topn]

def main():
    c = SCENARIO["claim"]
    print("\n" + "#" * 78)
    print("#  クレーム調査支援ワークスペース — ユーザージャーニー（再現）")
    print("#  あなた=品質保証部 / システム=Dify想定（本スクリプトはそのプロトタイプ）")
    print("#" * 78)

    scene(1, "受付 → 依頼書がワークスペースに着信")
    print(f"  顧客     : {c['customer']}")
    print(f"  製品     : {c['product_name']}")
    print(f"  構成     : {c['film_construction']}")
    print(f"  不良内容 : {c['defect_content']}")

    top = retrieve(c)
    scene(2, "AIが調査の道筋を提示（現場に行く前）")
    print(f"① 不良カテゴリ分類 → 『{c['defect_category']}』\n")
    print(f"② 類似事例（RAG / 上位{len(top)}件・版違い除外）")
    for sc, why, r in top:
        print(f"  [{r['id']}] 類似度{sc:>3.0f}  {r.get('defect_subtype')}")
        print(f"        原因: {r.get('cause_category')} / 対策: {', '.join(r.get('action_patterns') or [])}")
        print(f"        理由: {', '.join(why)}  ({r.get('customer')})")
    causes = Counter(r.get("cause_category") for _, _, r in top)
    print("\n  → 原因仮説の方向性: " + ", ".join(f"{k}×{v}" for k, v in causes.most_common()))

    print(f"\n③ 調査タスク")
    for t in P.TASK_TEMPLATES.get(c["defect_category"], P.TASK_TEMPLATES["_default"]):
        print(f"  □ {t}")
    print(f"\n④ ヒアリングリスト（機長向け）")
    for i, h in enumerate(P.HEARING_TEMPLATES.get(c["defect_category"], P.HEARING_TEMPLATES["_default"]), 1):
        print(f"  {i}. {h}")

    scene(3, "🟢 品質保証部による調査入力")
    print("  " + SCENARIO["investigation"])

    scene(4, "AIが調査結果を整理 → 原因仮説")
    print(f"  発生原因(仮説): {SCENARIO['occurrence_cause']}")
    print(f"  流出原因(仮説): {SCENARIO['outflow_cause']}")

    scene(5, "🟢 原因確定 → 対策確定")
    print(f"  【発生防止】{SCENARIO['action_prevent']}")
    print(f"  【流出防止】{SCENARIO['action_outflow']}")

    scene(6, "AIがクレーム報告書ドラフトを生成（過去様式踏襲）")
    print(report_draft(SCENARIO))

    print(f"\n{LINE}\n🏁 ジャーニー完走。AI=分類/類似事例/タスク/指南書/整理/報告書ドラフト、"
          f"人=調査入力/原因確定/対策確定。\n{LINE}")

def report_draft(s):
    c = s["claim"]
    return f"""
                                                      {s['report_date']}
{c['customer']}　御中
                                          {s['sender']}

        {c['product_name']}　異物混入についての報告書

拝啓　貴社益々ご清栄のこととお喜び申し上げます。平素は格別のご高配を賜り厚く
お礼申し上げます。この度は弊社製品の異物混入により多大なご迷惑をお掛け致しました
こと、深くお詫び申し上げます。下記の通り原因と対策をご報告申し上げます。　　敬具

                            記
不具合ロット　：（対象ロット・加工日／貴社№　記入）
品　名　　　　：{c['product_name']}
構　成　　　　：{c['film_construction']}
不具合内容　　：{c['defect_content']}
不具合発生原因：{s['occurrence_cause']}
不具合流出原因：{s['outflow_cause']}
対　策　　　　：
　【発生防止】{s['action_prevent']}
　【流出防止】{s['action_outflow']}

この様な不具合が無い様、細心の注意を払い品質向上に努めて参ります。　　　　以上。
"""

if __name__ == "__main__":
    main()
