import type { Database } from '@/lib/types'
import type { CaseRow } from '@/lib/filters'
import { formatCount } from '@/lib/format'

// Everything the dashboard shows is a pure function of the rows it is given.
// Filtering happens first (lib/filters.ts), then these functions turn the
// filtered rows into chart data and captions. Nothing here touches the network.

// The dashboard only needs which case a child belongs to and their age band, so
// it never loads names, addresses or phone numbers.
export type ChildRow = Pick<Database['public']['Views']['v_children']['Row'], 'case_id' | 'age_group'>

export const NOT_RECORDED = 'Not recorded'

// ---------- helpers ----------

const plural = (n: number, word: string) =>
  `${formatCount(n)} ${n === 1 ? word : word === 'child' ? 'children' : `${word}s`}`
export const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`
const allCases = (n: number) => (n === 1 ? 'The only case is' : `All ${formatCount(n)} cases are`)

/** A fine counts when an amount above zero is recorded. */
const hasFine = (c: CaseRow) => c.fine_amount !== null && c.fine_amount > 0

type Count = { name: string; value: number }

function countBy<T>(rows: T[], key: (row: T) => string): Count[] {
  const counts = new Map<string, number>()
  for (const r of rows) counts.set(key(r), (counts.get(key(r)) ?? 0) + 1)
  return [...counts.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
}

// Years from the first to the last, including years with no cases, so a gap
// shows as a dip to zero instead of the line skipping over it.
function yearRange(cases: CaseRow[]): number[] {
  const years = cases.map((c) => c.case_year).filter((y): y is number => y !== null)
  if (years.length === 0) return []
  const min = Math.min(...years)
  const max = Math.max(...years)
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

// ---------- filtering children by the case filters ----------

/** Children of the given cases. Children have no sector, so they follow their case. */
export function childrenOfCases(children: ChildRow[], cases: CaseRow[]): ChildRow[] {
  const ids = new Set(cases.map((c) => c.id))
  return children.filter((ch) => ch.case_id !== null && ids.has(ch.case_id))
}

// ---------- summary cards ----------

export type Summary = {
  totalCases: number
  ongoing: number
  disposed: number
  unknownStatus: number
  disposedWithFine: number
  /** 0 to 1, or null when no case is disposed. */
  fineRate: number | null
  totalChildren: number
  /** Cases that have at least one child record. Child statistics only cover these. */
  casesWithChildren: number
  totalFines: number
  casesWithFine: number
}

export function summarize(cases: CaseRow[], children: ChildRow[]): Summary {
  const disposed = cases.filter((c) => c.status === 'disposed')
  const disposedWithFine = disposed.filter(hasFine).length
  return {
    totalCases: cases.length,
    ongoing: cases.filter((c) => c.status === 'ongoing').length,
    disposed: disposed.length,
    unknownStatus: cases.filter((c) => c.status !== 'ongoing' && c.status !== 'disposed').length,
    disposedWithFine,
    fineRate: disposed.length === 0 ? null : disposedWithFine / disposed.length,
    totalChildren: children.length,
    casesWithChildren: cases.filter((c) => (c.child_count ?? 0) > 0).length,
    totalFines: cases.reduce((sum, c) => sum + (c.fine_amount ?? 0), 0),
    casesWithFine: cases.filter(hasFine).length,
  }
}

// ---------- chart 1: cases per year ----------

export type YearPoint = { year: number; cases: number }

export function casesPerYear(cases: CaseRow[]): YearPoint[] {
  const byYear = new Map<number, number>()
  for (const c of cases) if (c.case_year !== null) byYear.set(c.case_year, (byYear.get(c.case_year) ?? 0) + 1)
  return yearRange(cases).map((year) => ({ year, cases: byYear.get(year) ?? 0 }))
}

export function captionYears(cases: CaseRow[]): string {
  const points = casesPerYear(cases)
  if (points.length === 0) return 'No cases to show.'
  const total = points.reduce((s, p) => s + p.cases, 0)
  const peak = points.reduce((best, p) => (p.cases > best.cases ? p : best))
  if (points.length === 1) return `${allCases(total)} from ${points[0].year}.`
  const first = points[0].year
  const last = points[points.length - 1].year
  const ties = points.filter((p) => p.cases === peak.cases).length
  const most =
    ties > 1
      ? `${ties} years tie for the most (${formatCount(peak.cases)} each).`
      : `${peak.year} has the most (${formatCount(peak.cases)}).`
  return `${plural(total, 'case')} between ${first} and ${last}. ${most}`
}

// ---------- chart 2: cases by district (the map and the ranked list beside it) ----------

export const BANGLADESH_DISTRICTS = 64

export type DistrictCount = {
  districtId: number
  /** The spelling the map shapes carry (districts.geo_key). */
  geoKey: string
  name: string
  value: number
}

/** Cases per district, largest first. Districts with no cases are not listed. */
export function casesByDistrict(cases: CaseRow[]): DistrictCount[] {
  const byId = new Map<number, DistrictCount>()
  for (const c of cases) {
    if (c.district_id === null) continue
    const row = byId.get(c.district_id)
    if (row) row.value += 1
    else byId.set(c.district_id, { districtId: c.district_id, geoKey: c.geo_key ?? '', name: c.district ?? NOT_RECORDED, value: 1 })
  }
  return [...byId.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
}

export function captionDistricts(cases: CaseRow[]): string {
  const rows = casesByDistrict(cases)
  if (rows.length === 0) return 'No cases to show.'
  const [top] = rows
  if (rows.length === 1) return `${allCases(top.value)} in ${top.name}.`
  return `${top.name} has the most cases (${formatCount(top.value)} of ${formatCount(cases.length)}). ${rows.length} of ${BANGLADESH_DISTRICTS} districts have at least one case.`
}

// ---------- chart 3: cases by sub-sector ----------

export function casesBySubSector(cases: CaseRow[]): Count[] {
  return countBy(cases, (c) => c.sub_sector ?? NOT_RECORDED)
}

export function captionSubSectors(cases: CaseRow[]): string {
  const rows = casesBySubSector(cases)
  if (rows.length === 0) return 'No cases to show.'
  const recorded = rows.filter((r) => r.name !== NOT_RECORDED)
  const missing = rows.find((r) => r.name === NOT_RECORDED)?.value ?? 0
  const gap = missing > 0 ? ` ${plural(missing, 'case')} ${missing === 1 ? 'has' : 'have'} no sub-sector recorded.` : ''
  if (recorded.length === 0) return `No sub-sector is recorded for these cases.`
  const [top] = recorded
  return `${top.name} is the most common sub-sector (${formatCount(top.value)} of ${formatCount(cases.length)}).${gap}`
}

// ---------- chart 4: children by age group ----------

// Fixed order, youngest to oldest, with "Unknown" last. All five always appear,
// even at zero, so the reader sees there are none rather than wondering.
export const AGE_GROUPS = [
  { key: 'under_12', label: 'Under 12' },
  { key: '12_14', label: '12–14' },
  { key: '15_17', label: '15–17' },
  { key: '18_plus', label: '18+' }, // short on purpose: "18 and over" is too wide for a 5-column chart at 360px
  { key: 'unknown', label: 'Unknown' },
] as const

export type AgeBar = { key: (typeof AGE_GROUPS)[number]['key']; label: string; value: number }

export function childrenByAgeGroup(children: ChildRow[]): AgeBar[] {
  return AGE_GROUPS.map(({ key, label }) => ({
    key,
    label,
    // Anything the database could not place in a band (missing age) is "unknown".
    value: children.filter((c) => (c.age_group ?? 'unknown') === key).length,
  }))
}

export function captionAges(children: ChildRow[]): string {
  if (children.length === 0) return 'No children are recorded for these cases.'
  const bars = childrenByAgeGroup(children)
  const known = bars.filter((b) => b.key !== 'unknown')
  const top = known.reduce((best, b) => (b.value > best.value ? b : best))
  const unknown = bars.find((b) => b.key === 'unknown')?.value ?? 0
  const gap = unknown > 0 ? ` ${plural(unknown, 'child')} ${unknown === 1 ? 'has' : 'have'} no recorded age.` : ''
  if (top.value === 0) return `No child has a recorded age.${gap}`
  return `Most children are aged ${top.label} (${formatCount(top.value)} of ${formatCount(children.length)}).${gap}`
}

// ---------- chart 5: case status and fine outcome, by year ----------

// Stacked from the base up. "Unknown status" sits at the base so its neutral
// gray never touches the aqua segment (they are too close to tell apart).
export const STATUS_SERIES = [
  { key: 'unknown', label: 'Unknown status' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'disposedFine', label: 'Disposed, with fine' },
  { key: 'disposedNoFine', label: 'Disposed, no fine recorded' },
] as const

export type StatusKey = (typeof STATUS_SERIES)[number]['key']
export type StatusPoint = { year: number } & Record<StatusKey, number>

function statusKey(c: CaseRow): StatusKey {
  if (c.status === 'ongoing') return 'ongoing'
  if (c.status === 'disposed') return hasFine(c) ? 'disposedFine' : 'disposedNoFine'
  return 'unknown'
}

export function statusByYear(cases: CaseRow[]): StatusPoint[] {
  const points = new Map<number, StatusPoint>(
    yearRange(cases).map((year) => [year, { year, unknown: 0, ongoing: 0, disposedFine: 0, disposedNoFine: 0 }])
  )
  for (const c of cases) {
    if (c.case_year !== null) points.get(c.case_year)![statusKey(c)] += 1
  }
  return [...points.values()]
}

export function captionStatus(cases: CaseRow[]): string {
  const s = summarize(cases, [])
  if (s.totalCases === 0) return 'No cases to show.'
  const unknown = s.unknownStatus > 0 ? ` ${plural(s.unknownStatus, 'case')} ${s.unknownStatus === 1 ? 'has' : 'have'} an unknown status.` : ''
  if (s.disposed === 0) return `No case is disposed yet.${unknown}`
  return `Of ${plural(s.disposed, 'disposed case')}, ${formatCount(s.disposedWithFine)} (${pct(s.disposedWithFine, s.disposed)}) carried a fine.${unknown}`
}

// ---------- chart 6: district x sector heat map ----------

export type HeatMap = {
  /** Sector names, busiest first, with "Not recorded" always last. */
  columns: string[]
  /** Districts, busiest first. counts[i] belongs to columns[i]. */
  rows: { district: string; total: number; counts: number[] }[]
  /** The largest single cell, which sets the top of the color scale. */
  max: number
}

export function districtBySector(cases: CaseRow[]): HeatMap {
  const sectorOf = (c: CaseRow) => c.sector ?? NOT_RECORDED
  const columnTotals = new Map<string, number>()
  const byDistrict = new Map<string, Map<string, number>>()

  for (const c of cases) {
    const district = c.district ?? NOT_RECORDED
    const sector = sectorOf(c)
    columnTotals.set(sector, (columnTotals.get(sector) ?? 0) + 1)
    const row = byDistrict.get(district) ?? new Map<string, number>()
    row.set(sector, (row.get(sector) ?? 0) + 1)
    byDistrict.set(district, row)
  }

  const columns = [...columnTotals.keys()].sort(
    (a, b) =>
      Number(a === NOT_RECORDED) - Number(b === NOT_RECORDED) ||
      columnTotals.get(b)! - columnTotals.get(a)! ||
      a.localeCompare(b)
  )

  const rows = [...byDistrict.entries()]
    .map(([district, counts]) => {
      const cells = columns.map((sector) => counts.get(sector) ?? 0)
      return { district, total: cells.reduce((a, b) => a + b, 0), counts: cells }
    })
    .sort((a, b) => b.total - a.total || a.district.localeCompare(b.district))

  return { columns, rows, max: Math.max(0, ...rows.flatMap((r) => r.counts)) }
}

export function captionHeatMap(cases: CaseRow[]): string {
  const map = districtBySector(cases)
  if (cases.length === 0) return 'No cases to show.'

  // The most common pairing among cases whose sector is recorded.
  let best: { district: string; sector: string; value: number } | null = null
  for (const row of map.rows) {
    for (let i = 0; i < map.columns.length; i++) {
      if (map.columns[i] !== NOT_RECORDED && row.counts[i] > (best?.value ?? 0)) {
        best = { district: row.district, sector: map.columns[i], value: row.counts[i] }
      }
    }
  }

  const missing = cases.filter((c) => c.sector === null).length
  const gap = missing > 0 ? ` ${plural(missing, 'case')} ${missing === 1 ? 'has' : 'have'} no sector recorded.` : ''
  if (!best) return 'No sector is recorded for these cases.'
  return `The most common pairing is ${best.sector} in ${best.district} (${formatCount(best.value)} of ${formatCount(cases.length)} cases).${gap}`
}
