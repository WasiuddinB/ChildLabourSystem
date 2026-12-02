'use client'

import { useMemo, useState } from 'react'
import { AgeGroupChart } from '@/components/charts/age-group-chart'
import { CasesPerYearChart } from '@/components/charts/cases-per-year-chart'
import { ChartCard } from '@/components/charts/chart-card'
import { RankedBarList } from '@/components/charts/ranked-bar-list'
import { STATUS_COLORS, StatusByYearChart } from '@/components/charts/status-by-year-chart'
import { FilterBar } from '@/components/filter-bar'
import { ErrorMessage, Loading } from '@/components/status-message'
import { SummaryCards } from '@/components/summary-cards'
import { Button } from '@/components/ui/button'
import {
  STATUS_SERIES,
  TOP_DISTRICTS,
  captionAges,
  captionDistricts,
  captionStatus,
  captionSubSectors,
  captionYears,
  casesByDistrict,
  casesBySubSector,
  casesPerYear,
  childrenByAgeGroup,
  childrenOfCases,
  statusByYear,
  summarize,
  type ChildRow,
} from '@/lib/aggregate'
import { applyFilters, emptyFilters, type CaseRow } from '@/lib/filters'
import { useCases } from '@/lib/use-cases'
import { useChildren } from '@/lib/use-children'

const NO_CASES: CaseRow[] = []
const NO_CHILDREN: ChildRow[] = []
const n = (value: number) => value.toLocaleString('en-US')

// Both tables are fetched once. After that, every number and chart on this page is
// a pure function of (rows, filters), so changing a filter never touches the network.
export function Dashboard() {
  const cases = useCases()
  const children = useChildren()
  const [filters, setFilters] = useState(emptyFilters)

  const allCases = cases.status === 'ready' ? cases.rows : NO_CASES
  const allChildren = children.status === 'ready' ? children.rows : NO_CHILDREN

  const data = useMemo(() => {
    const filtered = applyFilters(allCases, filters)
    // Children have no sector or district of their own: they follow their case.
    const kids = childrenOfCases(allChildren, filtered)
    return {
      filtered,
      summary: summarize(filtered, kids),
      perYear: casesPerYear(filtered),
      status: statusByYear(filtered),
      districts: casesByDistrict(filtered),
      subSectors: casesBySubSector(filtered),
      ages: childrenByAgeGroup(kids),
      captions: {
        years: captionYears(filtered),
        status: captionStatus(filtered),
        districts: captionDistricts(filtered),
        subSectors: captionSubSectors(filtered),
        ages: captionAges(kids),
      },
    }
  }, [allCases, allChildren, filters])

  if (cases.status === 'loading' || children.status === 'loading') return <Loading what="dashboard" />
  if (cases.status === 'error') return <ErrorMessage>Could not load cases: {cases.message}</ErrorMessage>
  if (children.status === 'error') return <ErrorMessage>Could not load children: {children.message}</ErrorMessage>

  return (
    <div className="space-y-6">
      {/* One filter row above everything it scopes. */}
      <FilterBar rows={allCases} filters={filters} onChange={setFilters} />

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {n(data.filtered.length)} of {n(allCases.length)} cases
      </p>

      <SummaryCards summary={data.summary} />

      {data.filtered.length === 0 ? (
        <div className="space-y-3 rounded-lg border p-8 text-center text-sm text-muted-foreground">
          <p>No cases match these filters.</p>
          <Button variant="outline" size="sm" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <ChartCard
            title="Cases per year"
            caption={data.captions.years}
            columns={[
              { header: 'Year', cell: (r) => r.year },
              { header: 'Cases', cell: (r) => n(r.cases), numeric: true },
            ]}
            rows={data.perYear}
          >
            <CasesPerYearChart data={data.perYear} />
          </ChartCard>

          <ChartCard
            title="Case status and fine outcome, by year"
            caption={data.captions.status}
            legend={STATUS_SERIES.map((s) => ({ label: s.label, color: STATUS_COLORS[s.key] }))}
            columns={[
              { header: 'Year', cell: (r) => r.year },
              ...STATUS_SERIES.map((s) => ({
                header: s.label,
                cell: (r: (typeof data.status)[number]) => n(r[s.key]),
                numeric: true,
              })),
            ]}
            rows={data.status}
          >
            <StatusByYearChart data={data.status} />
          </ChartCard>

          <ChartCard
            title="Cases by district"
            caption={data.captions.districts}
            columns={[
              { header: 'District', cell: (r) => r.name },
              { header: 'Cases', cell: (r) => n(r.value), numeric: true },
            ]}
            rows={data.districts}
          >
            <RankedBarList data={data.districts.slice(0, TOP_DISTRICTS)} />
          </ChartCard>

          <ChartCard
            title="Cases by sub-sector"
            caption={data.captions.subSectors}
            columns={[
              { header: 'Sub-sector', cell: (r) => r.name },
              { header: 'Cases', cell: (r) => n(r.value), numeric: true },
            ]}
            rows={data.subSectors}
          >
            <RankedBarList data={data.subSectors} />
          </ChartCard>

          <ChartCard
            title="Children by age group"
            caption={data.captions.ages}
            columns={[
              { header: 'Age group', cell: (r) => r.label },
              { header: 'Children', cell: (r) => n(r.value), numeric: true },
            ]}
            rows={data.ages}
          >
            <AgeGroupChart data={data.ages} />
          </ChartCard>
        </div>
      )}
    </div>
  )
}
