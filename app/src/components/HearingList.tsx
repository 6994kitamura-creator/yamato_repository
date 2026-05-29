import { useState } from 'react'

interface Props {
  items: string[]
}

export default function HearingList({ items }: Props) {
  const [notes, setNotes] = useState<Record<number, string>>({})

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">機長・助手への聴取項目。回答をメモしてください。</p>
      {items.map((item, i) => (
        <div key={i} className="space-y-1">
          <p className="text-sm font-medium text-gray-700">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold mr-1.5 shrink-0">
              {i + 1}
            </span>
            {item}
          </p>
          <textarea
            value={notes[i] ?? ''}
            onChange={e => setNotes(n => ({ ...n, [i]: e.target.value }))}
            placeholder="回答・メモ"
            rows={2}
            className="w-full rounded border border-gray-200 px-2.5 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-400 resize-none bg-gray-50"
          />
        </div>
      ))}
    </div>
  )
}
