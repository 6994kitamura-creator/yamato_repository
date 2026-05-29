import { Router } from 'express'
import { searchSimilar, getTaskTemplate, getHearingTemplate } from '../services/search.js'
import type { SearchQuery } from '../services/search.js'

export const claimsRouter = Router()

claimsRouter.post('/analyze', (req, res) => {
  const { customer, product_name, film_construction, defect_category, defect_content } = req.body as {
    customer?: string
    product_name?: string
    film_construction?: string
    defect_category: string
    defect_content?: string
  }

  if (!defect_category) {
    res.status(400).json({ error: '不良カテゴリは必須です' })
    return
  }

  const query: SearchQuery = { defect_category, film_construction, defect_content, customer }
  const similarCases = searchSimilar(query)
  const tasks = getTaskTemplate(defect_category)
  const hearingItems = getHearingTemplate(defect_category)

  // 類似事例から対策候補を集計
  const actionCount: Record<string, number> = {}
  const causeCount: Record<string, number> = {}
  for (const r of similarCases) {
    for (const a of r.claim.action_patterns ?? []) {
      actionCount[a] = (actionCount[a] ?? 0) + 1
    }
    const c = r.claim.cause_category
    if (c) causeCount[c] = (causeCount[c] ?? 0) + 1
  }

  const actionCandidates = Object.entries(actionCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([pattern, count]) => ({ pattern, count }))

  const causeDirections = Object.entries(causeCount)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }))

  res.json({
    analysis: { customer, product_name, film_construction, defect_category, defect_content },
    similar_cases: similarCases,
    tasks,
    hearing_items: hearingItems,
    action_candidates: actionCandidates,
    cause_directions: causeDirections,
  })
})
