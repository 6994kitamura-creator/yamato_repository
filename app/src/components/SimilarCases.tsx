import type { SearchResult } from '../types'

interface Props {
  cases: SearchResult[]
}

const SCORE_COLOR = (score: number) => {
  if (score >= 5) return 'bg-red-100 text-red-700'
  if (score >= 3) return 'bg-orange-100 text-orange-700'
  return 'bg-yellow-100 text-yellow-700'
}

export default function SimilarCases({ cases }: Props) {
  if (cases.length === 0) {
    return <p className="text-sm text-gray-500 italic">類似事例は見つかりませんでした。</p>
  }

  return (
    <div className="space-y-3">
      {cases.map((r, i) => (
        <div key={r.claim.id} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-gray-400">#{r.claim.id}</span>
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${SCORE_COLOR(r.score)}`}>
                類似度 {r.score}
              </span>
              <span className="text-xs text-gray-500">{r.claim.defect_category}</span>
            </div>
            <span className="text-xs text-gray-400 shrink-0">{r.claim.report_date ?? ''}</span>
          </div>

          <p className="text-sm font-medium text-gray-800">{r.claim.defect_subtype}</p>
          <p className="text-xs text-gray-500 mt-0.5">{r.claim.customer} / {r.claim.product_name}</p>

          <div className="mt-2 grid grid-cols-2 gap-x-4 text-xs">
            <div>
              <span className="font-medium text-gray-600">原因: </span>
              <span className="text-gray-700">{r.claim.cause_category}</span>
            </div>
            <div>
              <span className="font-medium text-gray-600">対策: </span>
              <span className="text-gray-700">{(r.claim.action_patterns ?? []).join(' / ')}</span>
            </div>
          </div>

          {r.claim.occurrence_cause_summary && (
            <p className="mt-1.5 text-xs text-gray-600 line-clamp-2 border-t border-gray-100 pt-1.5">
              {r.claim.occurrence_cause_summary}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap gap-1">
            {r.reasons.map((reason, j) => (
              <span key={j} className="inline-flex text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">
                {reason}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
