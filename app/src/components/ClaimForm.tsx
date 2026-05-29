import { useState } from 'react'
import type { ClaimFormData } from '../types'

const DEFECT_CATEGORIES = [
  '異物混入',
  'シワ',
  'ラミ剥離・浮き',
  '継ぎ・申し送り漏れ',
  '硬化不良',
  'カール・波打ち',
  'デラミ',
  'シール不良',
  '汚れ',
  'その他',
]

interface Props {
  onSubmit: (data: ClaimFormData) => void
  loading: boolean
}

export default function ClaimForm({ onSubmit, loading }: Props) {
  const [form, setForm] = useState<ClaimFormData>({
    customer: '',
    product_name: '',
    film_construction: '',
    defect_category: '異物混入',
    defect_content: '',
  })

  const set = (k: keyof ClaimFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">顧客名</label>
        <input
          type="text"
          value={form.customer}
          onChange={set('customer')}
          placeholder="例: 朋和産業株式会社"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">製品名</label>
        <input
          type="text"
          value={form.product_name}
          onChange={set('product_name')}
          placeholder="例: とろろ昆布 20g 改2"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">フィルム構成</label>
        <input
          type="text"
          value={form.film_construction}
          onChange={set('film_construction')}
          placeholder="例: PET#12/PE15/AL7μ//TUXFCD#50"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          不良カテゴリ <span className="text-red-500">*</span>
        </label>
        <select
          value={form.defect_category}
          onChange={set('defect_category')}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {DEFECT_CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          不良内容 <span className="text-red-500">*</span>
        </label>
        <textarea
          value={form.defect_content}
          onChange={set('defect_content')}
          required
          rows={5}
          placeholder="クレームの内容を詳しく記入してください&#10;例: 製品にシール状の異物が混入。混入経路が不明。サンプル返却あり、全数検品要望あり。"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !form.defect_content.trim()}
        className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? '調査中...' : '調査開始'}
      </button>
    </form>
  )
}
