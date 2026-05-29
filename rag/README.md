# クレーム対応 RAG＆プロトタイプ — 実行手順書

> このフォルダ単体で、クレーム調査支援ワークスペースの**ジャーニーを再現**できる。
> RAG母体＝過去クレーム報告書122件を構造化したコーパス。すべてローカル完結（外部送信なし）。

## ⚠️ 機密
`source/` に実顧客名・担当者名を含むクレーム報告書原本（約185MB）を同梱。`claims/*.md` も同様。
**ISMS情報分類に従って取り扱うこと。** 外部送信・無関係者への共有は不可。

---

## 必要環境
- **Python 3**（標準ライブラリのみ。追加インストール不要）
- macOS の `textutil`（※コーパスを**再ビルド**する場合のみ。ジャーニー再現には不要）

## クイックスタート

```bash
# ① ユーザージャーニーをエンドツーエンドで再現（着信→分類→類似事例→タスク→ヒアリング→原因→対策→報告書ドラフト）
python3 journey.py

# ② 任意のクレームでプロトタイプを回す（prototype.py 末尾の SAMPLE を書き換え）
python3 prototype.py

# ③ 索引を再生成（claims/*.md を編集・追加したとき）
python3 build_index.py
```

## ファイル構成

| パス | 役割 |
|---|---|
| `journey.py` | **ジャーニー再現スクリプト**（end-to-end）。`SCENARIO` を書き換えれば別ケースで再現 |
| `prototype.py` | 検索＋①〜⑤出力のプロトタイプ本体（journey.py から共用） |
| `build_index.py` | `claims/*.md` のフロントマター→ `index.json` ＋ `_logs/analysis-summary.md` を生成 |
| `extract.sh` | 報告書(.doc/.docx)→テキスト再抽出（コーパス再ビルドの第1段） |
| `index.json` | 検索索引（RAGのメタデータ） |
| `claims/NNN-*.md` | 構造化済みクレーム報告書 122件（1報告書1md） |
| `source/` | クレーム報告書**原本**（doc/docx/pdf/xls/jpg、機密） |
| `_staging/` | 抽出テキスト（中間生成物） |
| `_logs/analysis-summary.md` | カテゴリ分布・原因分布・**対策パターン実分布**・クロス集計 |
| `_CONTEXT.md` | 構造化mdのスキーマ定義（語彙・分類体系）。再ビルド時の指示書 |

## コーパスの再ビルド／拡張手順
新しい報告書を取り込む、または作り直す場合:
```bash
# 1. 報告書(.doc/.docx)を source/ に置く
# 2. テキスト抽出
bash extract.sh            # （別フォルダなら: bash extract.sh /path/to/reports）
# 3. _staging/*.txt と _CONTEXT.md を LLM に渡し、スキーマ通りに claims/NNN-*.md を生成
#    （この第2段はLLMによる構造化。決定論スクリプトではない）
# 4. 索引・サマリ再生成
python3 build_index.py
```

## データ仕様（claims/*.md フロントマター）
`id / source_file / customer / product_name / film_construction / defect_category /
defect_subtype / cause_category / occurrence_cause_summary / outflow_cause_summary /
action_patterns / extraction / duplicate_of`
- `defect_category` 語彙・`cause_category`・`action_patterns`(10分類) の定義は `_CONTEXT.md` 参照。

## Dify本実装への対応
このプロトタイプの各処理は Dify の以下に対応する（詳細: `../processes/claim-handling.md` B章）:
- 類似事例検索（本プロトタイプはキーワード一致）→ **Dify Knowledge のベクトル検索**
- タスク/ヒアリング/報告書生成 → **LLMノード**　／　基幹連携 → **HTTPノード**（フェーズ2）
