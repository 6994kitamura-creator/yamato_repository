import { useState } from 'react'
import type { SupportResult } from '../types'
import SimilarCases from './SimilarCases'
import TaskList from './TaskList'
import HearingList from './HearingList'

interface Props {
  result: SupportResult
  onReset: () => void
}

type Tab = 'similar' | 'tasks' | 'hearing' | 'actions'

const TABS: { id: Tab; label: string }[] = [
  { id: 'similar', label: '類似事例' },
  { id: 'tasks', label: '調査タスク' },
  { id: 'hearing', label: 'ヒアリング' },
  { id: 'actions', label: '対策候補' },
]

export default function CaseWorkspace({ result, onReset }: Props) {
  const [tab, setTab] = useState<Tab>('similar')
  const { analysis, similar_cases, tasks, hearing_items, action_candidates, cause_directions } = result

  return (
    <div className="flex flex-col h-full">
      {/* 案件トップ */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                {analysis.defect_category}
              </span>
              {similar_cases.length > 0 ? (
                <span className="text-xs text-gray-500">類似事例 {similar_cases.length} 件</span>
              ) : (
                <span className="text-xs text-orange-500">類似事例なし（新規・原因不明）</span>
              )}
            </div>
            <h2 className="text-base font-semibold text-gray-900">
              {analysis.product_name || '（製品名未入力）'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {analysis.customer || '顧客名未入力'}
              {analysis.film_construction && (
                <span className="ml-2 font-mono text-xs text-gray-400">{analysis.film_construction}</span>
              )}
            </p>
          </div>
          <button
            onClick={onReset}
            className="text-xs text-gray-400 hover:text-gray-600 underline shrink-0"
          >
            新規入力
          </button>
        </div>

        {analysis.defect_content && (
          <p className="mt-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
            {analysis.defect_content}
          </p>
        )}

        {cause_directions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="text-xs text-gray-500 mr-1">原因方向性：</span>
            {cause_directions.map(c => (
              <span key={c.category} className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                {c.category} ×{c.count}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* タブ */}
      <div className="flex border-b border-gray-200 mb-4">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.id === 'similar' && similar_cases.length > 0 && (
              <span className="ml-1.5 text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full">
                {similar_cases.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* タブコンテンツ */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'similar' && <SimilarCases cases={similar_cases} />}
        {tab === 'tasks' && <TaskList tasks={tasks} />}
        {tab === 'hearing' && <HearingList items={hearing_items} />}
        {tab === 'actions' && (
          <div className="space-y-2">
            <p className="text-xs text-gray-500 mb-3">類似事例で採用された対策パターンの頻度（多い順）</p>
            {action_candidates.length === 0 ? (
              <p className="text-sm text-gray-500 italic">対策候補なし</p>
            ) : (
              action_candidates.map(a => (
                <div key={a.pattern} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-2.5">
                  <div className="flex-1 text-sm text-gray-700">{a.pattern}</div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="h-1.5 bg-indigo-400 rounded-full" style={{ width: `${a.count * 12}px`, maxWidth: '60px' }} />
                    <span className="text-xs text-gray-400">{a.count}件</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
