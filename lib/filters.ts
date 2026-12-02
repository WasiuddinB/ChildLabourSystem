import type { Database } from '@/lib/types'

// One row of the v_cases view (every column of a view is nullable in the generated types).
export type CaseRow = Database['public']['Views']['v_cases']['Row']

// Select values. 'all' = no filter. 'none' = rows with no value recorded (sector only).
export const ALL = 'all'
export const NONE = 'none'

// All filters as strings so they bind straight to <Select>. Shared by the case
// list and (later) the dashboard: changing a filter never hits the network.
export type Filters = {
  q: string
  yearFrom: string
  yearTo: string
  district: string
  sector: string
  nature: string
  status: string
}

export const emptyFilters: Filters = {
  q: '',
  yearFrom: ALL,
  yearTo: ALL,
  district: ALL,
  sector: ALL,
  nature: ALL,
  status: ALL,
}

export function hasActiveFilters(f: Filters) {
  return (Object.keys(emptyFilters) as (keyof Filters)[]).some(
    (key) => f[key] !== emptyFilters[key]
  )
}

export function applyFilters(rows: CaseRow[], f: Filters): CaseRow[] {
  const q = f.q.trim().toLowerCase()
  const from = f.yearFrom === ALL ? null : Number(f.yearFrom)
  const to = f.yearTo === ALL ? null : Number(f.yearTo)

  return rows.filter((r) => {
    if (from !== null && (r.case_year === null || r.case_year < from)) return false
    if (to !== null && (r.case_year === null || r.case_year > to)) return false
    if (f.district !== ALL && String(r.district_id) !== f.district) return false
    if (f.sector === NONE) {
      if (r.sector_id !== null) return false
    } else if (f.sector !== ALL && String(r.sector_id) !== f.sector) {
      return false
    }
    if (f.nature !== ALL && r.nature !== f.nature) return false
    if (f.status !== ALL && r.status !== f.status) return false

    if (q) {
      const haystack = `${r.establishment ?? ''} ${r.complainant ?? ''} ${r.accused ?? ''}`
      if (!haystack.toLowerCase().includes(q)) return false
    }
    return true
  })
}

export type FilterOption = { value: string; label: string }

// Dropdown choices come from the data itself, so the district list shows the
// 18 districts that have cases rather than all 64.
export function buildOptions(rows: CaseRow[]) {
  const years = [...new Set(rows.map((r) => r.case_year).filter((y): y is number => y !== null))].sort(
    (a, b) => a - b
  )

  const districts = new Map<number, string>()
  const sectors = new Map<number, string>()
  let hasNoSector = false
  for (const r of rows) {
    if (r.district_id !== null && r.district) districts.set(r.district_id, r.district)
    if (r.sector_id !== null && r.sector) sectors.set(r.sector_id, r.sector)
    else hasNoSector = true
  }

  const toOptions = (m: Map<number, string>): FilterOption[] =>
    [...m.entries()]
      .map(([id, label]) => ({ value: String(id), label }))
      .sort((a, b) => a.label.localeCompare(b.label))

  const sectorOptions = toOptions(sectors)
  if (hasNoSector) sectorOptions.push({ value: NONE, label: 'Not recorded' })

  return {
    years: years.map(String),
    districts: toOptions(districts),
    sectors: sectorOptions,
  }
}

export const NATURE_OPTIONS: FilterOption[] = [
  { value: 'general', label: 'General' },
  { value: 'hazardous', label: 'Hazardous' },
  { value: 'unknown', label: 'Unknown' },
]

export const STATUS_OPTIONS: FilterOption[] = [
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'disposed', label: 'Disposed' },
  { value: 'unknown', label: 'Unknown' },
]
