import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'
import type { ClaimEntry, SearchResult } from '../../src/types.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const INDEX_PATH = path.resolve(__dirname, '../../../rag/index.json')

let _index: ClaimEntry[] | null = null
function getIndex(): ClaimEntry[] {
  if (!_index) _index = JSON.parse(readFileSync(INDEX_PATH, 'utf-8'))
  return _index!
}

function tokenizeConstruction(s: string | null | undefined): Set<string> {
  if (!s) return new Set()
  return new Set(s.split(/[/／#＃\s]+/).filter(t => t && !/^\d+$/.test(t)))
}

function extractKeywords(s: string | null | undefined): Set<string> {
  if (!s) return new Set()
  const matches = s.match(/[ぁ-んァ-ヶ一-龠A-Za-z]{2,}/g) ?? []
  return new Set(matches)
}

function intersection<T>(a: Set<T>, b: Set<T>): Set<T> {
  return new Set([...a].filter(x => b.has(x)))
}

function union<T>(a: Set<T>, b: Set<T>): Set<T> {
  return new Set([...a, ...b])
}

export interface SearchQuery {
  defect_category: string
  film_construction?: string
  defect_content?: string
  customer?: string
}

export function searchSimilar(query: SearchQuery, topN = 8): SearchResult[] {
  const qConstr = tokenizeConstruction(query.film_construction)
  const qKw = extractKeywords(query.defect_content)

  const results: SearchResult[] = []

  for (const rec of getIndex()) {
    if (rec.duplicate_of) continue

    let s = 0
    const reasons: string[] = []

    if (rec.defect_category === query.defect_category) {
      s += 3
      reasons.push('同一カテゴリ')
    }

    const constrOv = intersection(tokenizeConstruction(rec.film_construction), qConstr)
    if (constrOv.size > 0) {
      s += 2 * constrOv.size
      reasons.push(`構成一致:${[...constrOv].sort().join('/')}`)
    }

    const kw = intersection(
      union(extractKeywords(rec.defect_subtype), extractKeywords(rec.occurrence_cause_summary)),
      qKw
    )
    if (kw.size > 0) {
      s += kw.size
      reasons.push(`現象語:${[...kw].sort().join('/')}`)
    }

    if (rec.customer && query.customer && rec.customer === query.customer) {
      s += 1
      reasons.push('同一顧客')
    }

    if (s > 0) {
      results.push({ score: s, reasons, claim: rec })
    }
  }

  results.sort((a, b) => b.score - a.score)
  return results.slice(0, topN)
}

export const TASK_TEMPLATES: Record<string, string[]> = {
  '異物混入': [
    '返却サンプル・現品確認',
    '異物の種類/色/形状/大きさを記録・写真',
    '加工日報・製品カード・検品記録を確認',
    '当日機長・助手へ聞き取り',
    '機械周辺/乾燥ボックス内の清掃・残留物を確認',
    '前後加工品への波及可能性を確認',
    '全数検品要否を判断',
  ],
  'シワ': [
    '返却サンプル・現品で発生位置を確認',
    '加工日報の張力・速度・パウダー量を確認',
    '巻き締まり/エージング影響を確認',
    '当日機長へ聞き取り',
    '前後ロットの同現象有無を確認',
  ],
  'ラミ剥離・浮き': [
    '返却サンプル・現品確認',
    '接着剤(塗布量/配合/ノリ切れ)を確認',
    '圧胴/メタリング/スムージングロールの状態確認',
    '加工日報・エージング条件を確認',
    '当日機長へ聞き取り',
    '波及範囲(同条件/同機械)を確認',
  ],
  '継ぎ・申し送り漏れ': [
    '製品カードと前工程カードの照合',
    'インライン検査の継ぎ記録を確認',
    '申し送り・引継ぎ経緯を聞き取り',
    '波及(同ロット/前後)を確認',
  ],
  '硬化不良': [
    '返却サンプル・端面ベタつき確認',
    '接着剤配合比/撹拌/供給装置を確認',
    'エージング時間・温度を確認',
    '当日機長へ聞き取り',
  ],
  '_default': [
    '返却サンプル・現品確認',
    '加工日報・製品カード・検品記録を確認',
    '当日機長・助手へ聞き取り',
    '波及範囲を確認',
    '全数検品要否を判断',
  ],
}

export const HEARING_TEMPLATES: Record<string, string[]> = {
  '異物混入': [
    '当日の加工で異常（停止/段取り替え/原反切替）はあったか',
    '機械周辺・乾燥ボックス内に残留物や一時貼付物はなかったか',
    '清掃は手順通り行ったか/残留はなかったか',
    '検品機で検知の有無、検知後の処置は',
    '前後加工品で同種異物のリスクは',
  ],
  '_default': [
    '当日の加工で異常はあったか',
    '設定・原反取り違えはなかったか',
    '検品での違和感・処置は',
    '前後加工品のリスクは',
  ],
}

export function getTaskTemplate(category: string): string[] {
  return TASK_TEMPLATES[category] ?? TASK_TEMPLATES['_default']
}

export function getHearingTemplate(category: string): string[] {
  return HEARING_TEMPLATES[category] ?? HEARING_TEMPLATES['_default']
}
