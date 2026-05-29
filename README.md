---
title: 大和グループ 業務可視化KB — 入口
status: draft
last_updated: 2026-05-29
tags: [yamato, soft-packaging, business-visualization, automation, demo]
---

# 大和グループ（yama10）業務可視化KB

> 研修向け「会社ナレッジベース構築デモ」の対象企業。
> 軟包装フィルム加工メーカーの業務を可視化し、そこから自動化フローを発見・検討し、ミニマム開発まで持っていく。

---

## このKBの狙い（3ステップ）

1. **可視化** — 組織・業務フロー・工程を構造化して全体像を掴む
2. **自動化フローの発見・検討** — 可視化から「重い・反復的・属人的」なポイントを抽出
3. **ミニマム開発** — 効果の高い1点に絞ってPoC的に作る

自動化の検討は「確認済み情報」の上にしか乗せられない。
だから各ファイルは **確認済み / 仮説 / 未確認** を明示し、未確認は [hearing-log](hearing-log.md) に積む。

### 凡例（全ファイル共通）
- ✅ **確認済み** — 公開情報またはヒアリングで裏取り済み
- 🔶 **仮説** — 一般論や状況からの推測。要確認
- ❓ **未確認** — 次のヒアリングで聞く

---

## ファイル構成

| ファイル | 内容 |
|----------|------|
| [company.md](company.md) | 会社概要・グループ構成・業界分類（公開情報ベース） |
| [organization.md](organization.md) | 組織図・各部署の役割・受注2系統 |
| [business-flow.md](business-flow.md) | 業務フロー全体図・新規案件フロー・工程と担当部署の対応 |
| [hearing-log.md](hearing-log.md) | ヒアリング履歴・未確認事項・次に聞くこと |
| [automation.md](automation.md) | 自動化候補の発見と検討（ミニマム開発の起点） |
| [processes/](processes/) | 工程・業務プロセスごとの詳細フロー（1テーマ1ファイル） |
| └ [dry-lamination.md](processes/dry-lamination.md) | ドライラミネート加工（製造部） ✅ |
| └ [claim-handling.md](processes/claim-handling.md) | クレーム対応 As-Is完全定義＋To-Be設計（最も深掘り済み） ✅ |
| [index.html](index.html) | 可視化デモ（会社概要・組織図・業務フロー・工程・自動化候補）※ブラウザで開く |
| [tobe-claim-handling.html](tobe-claim-handling.html) | クレーム対応 To-Be（Dify）デモ ※ブラウザで開く |
| [rag/](rag/) | **クレーム対応PoC**：RAGコーパス＋プロトタイプ＋ジャーニー再現。[rag/README.md](rag/README.md) 参照 |

---

## 🚀 再現手順（このフォルダだけで動く）

要件: **Python 3（標準ライブラリのみ）**。可視化HTMLはブラウザで開くだけ（Mermaid図はネット接続時に描画）。

```bash
# クレーム調査支援ワークスペースのユーザージャーニーをエンドツーエンドで再現
cd rag && python3 journey.py

# 任意のクレームで回す（rag/prototype.py の SAMPLE を編集）
cd rag && python3 prototype.py
```
- 可視化デモ: `index.html` / `tobe-claim-handling.html` をブラウザで開く
- 詳細な実行・再ビルド手順は [rag/README.md](rag/README.md)
- 読む順番（業務理解）: [company](company.md) → [organization](organization.md) → [business-flow](business-flow.md) → [processes/claim-handling](processes/claim-handling.md) → [automation](automation.md)

## 🔒 納品時の注意（機密）
`rag/source/` と `rag/claims/` は**実顧客名・担当者名を含むクレーム報告書**（約185MB）を含む。
ISMS情報分類に従って取り扱い、外部送信・無関係者への共有を行わないこと。すべてローカル完結で外部APIへの送信はない。

---

## 現状ステータス（2026-05-29）

- ✅ 会社概要・業界分類を公開情報から把握
- ✅ 組織図のたたき台を確定（受注2系統＋製造4部署＋横串3部署＋管理2部署）
- ✅ 新規案件の業務フローを把握（受注→仕様設計→材料選定→工程指示→製造→出荷）
- ✅ **ドライラミネート工程を深掘り完了**（機長/助手、条件決定ロジック、記録物4種、課題4つ）→ [processes/dry-lamination.md](processes/dry-lamination.md)
- 🔶 営業部 / 業務統括部の責任範囲の違いは把握。詳細の差分は要深掘り
- ❓ 「仕様設計」「加工条件決定」がともに属人的な思考労働 → ここが最大の自動化候補

### 浮かび上がった本丸（自動化）
**加工条件 ↔ 良品/不良結果が一体で評価・学習できる状態になっていない。**
「前回条件を参照する」→「前回条件が本当に良かったかを評価して再利用する」への転換が肝。
記録は加工日報・基幹システム・製品カード・原反シールに分散。→ [automation.md](automation.md)

### クレーム対応＝最も設計が進んだ自動化候補（#6）
As-Isを漏れなく定義 → To-Beの「クレーム調査支援ワークスペース」MVPまで設計済み → [processes/claim-handling.md](processes/claim-handling.md)。
依頼書の情報源は「顧客クレーム内容＋基幹システム」の2つだけ＝機械化しやすい。クレーム結果は #0 の加工条件マスタへフィードバックして連動する。

### 次のアクション
1. **クレーム対応To-Beの3論点を確定**: 対策パターン数／波及範囲を決めるキー／紙資料のデータ化範囲（＋基幹APIの有無）
2. ドライラミの「条件項目の具体・記録場所・不良分類・結果フィードバック有無」を確定（条件評価DBのPoC設計に直結）
3. 残り3工程（押出しラミ・スリット・製袋）を同じ型で深掘り → `processes/` に追加
