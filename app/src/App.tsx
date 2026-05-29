import { useState } from 'react'
import type { ClaimFormData, SupportResult } from './types'
import ClaimForm from './components/ClaimForm'
import CaseWorkspace from './components/CaseWorkspace'

export default function App() {
  const [result, setResult] = useState<SupportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (data: ClaimFormData) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error(`サーバーエラー: ${res.status}`)
      const json: SupportResult = await res.json()
      setResult(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : '不明なエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-7 h-7 bg-indigo-600 rounded-md flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900">クレーム対応支援ツール</h1>
            <p className="text-xs text-gray-400">大和グループ — 品質保証部</p>
          </div>
        </div>
      </header>

      {/* メインレイアウト */}
      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6 h-[calc(100vh-57px)]">
        {/* 左: 入力フォーム */}
        <aside className="w-80 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 h-full overflow-y-auto">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">クレーム報告依頼書</h2>
            <ClaimForm onSubmit={handleSubmit} loading={loading} />
            {error && (
              <div className="mt-3 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>
        </aside>

        {/* 右: ワークスペース */}
        <main className="flex-1 min-w-0">
          {result ? (
            <CaseWorkspace result={result} onReset={() => setResult(null)} />
          ) : (
            <div className="h-full flex items-center justify-center text-center">
              <div>
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-500">左のフォームに情報を入力して</p>
                <p className="text-sm text-gray-400">「調査開始」を押してください</p>
                {loading && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-indigo-600">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span className="text-sm">類似事例を検索中...</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
