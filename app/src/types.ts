export interface ClaimEntry {
  id: string
  _md: string
  customer: string
  product_name: string
  film_construction: string
  defect_category: string
  defect_subtype: string
  cause_category: string
  action_patterns: string[]
  occurrence_cause_summary: string
  outflow_cause_summary?: string
  report_date: string | null
  extraction: string
  duplicate_of: string | null
}

export interface SearchResult {
  score: number
  reasons: string[]
  claim: ClaimEntry
}

export interface ClaimFormData {
  customer: string
  product_name: string
  film_construction: string
  defect_category: string
  defect_content: string
}

export interface SupportResult {
  analysis: ClaimFormData
  similar_cases: SearchResult[]
  tasks: string[]
  hearing_items: string[]
  action_candidates: { pattern: string; count: number }[]
  cause_directions: { category: string; count: number }[]
}
