'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AgeGroupChart } from '@/components/charts/age-group-chart'
import { CasesPerYearChart } from '@/components/charts/cases-per-year-chart'
import { ChartCard } from '@/components/charts/chart-card'
import { DistrictSectorHeatmap } from '@/components/charts/district-sector-heatmap'
import { RankedBarList } from '@/components/charts/ranked-bar-list'
import { STATUS_COLORS, StatusByYearChart } from '@/components/charts/status-by-year-chart'
import { FilterBar } from '@/components/filter-bar'
import { DistrictMapCard } from '@/components/map/district-map-card'
import { ErrorMessage, Loading } from '@/components/status-message'
import { SummaryCards } from '@/components/summary-cards'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  STATUS_SERIES,
  captionAges,
  captionDistricts,
  captionHeatMap,
  captionStatus,
  captionSubSectors,
  captionYears,
  casesBySubSector,
  casesPerYear,
  childrenByAgeGroup,
  childrenOfCases,
  districtBySector,
  statusByYear,
  summarize,
  type ChildRow,
} from '@/lib/aggregate'
import { ALL, applyFilters, emptyFilters, type CaseRow } from '@/lib/filters'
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
    // The map and its list ignore the district filter, so picking a district keeps
    // every other district visible and the pick can be undone from the map.
    const forMap = applyFilters(allCases, { ...filters, district: ALL })
    return {
      filtered,
      forMap,
      summary: summarize(filtered, kids),
      perYear: casesPerYear(filtered),
      status: statusByYear(filtered),
      subSectors: casesBySubSector(filtered),
      ages: childrenByAgeGroup(kids),
      heatMap: districtBySector(filtered),
      captions: {
        years: captionYears(filtered),
        status: captionStatus(filtered),
        districts: captionDistricts(forMap),
        subSectors: captionSubSectors(filtered),
        ages: captionAges(kids),
        heatMap: captionHeatMap(filtered),
      },
    }
  }, [allCases, allChildren, filters])

  // Clicking a district on the map or in the list toggles the district filter.
  const selectDistrict = (districtId: string) =>
    setFilters((f) => ({ ...f, district: f.district === districtId ? ALL : districtId }))

  if (cases.status === 'loading' || children.status === 'loading') return <Loading what="dashboard" />
  if (cases.status === 'error') return <ErrorMessage>Could not load cases: {cases.message}</ErrorMessage>
  if (children.status === 'error') return <ErrorMessage>Could not load children: {children.message}</ErrorMessage>

  if (allCases.length === 0) {
    return (
      <div className="space-y-3 rounded-lg border p-8 text-center text-sm text-muted-foreground">
        <p>There are no cases yet. The dashboard fills in as cases are added.</p>
        <Link href="/cases/new" className={buttonVariants({ size: 'sm' })}>
          Add the first case
        </Link>
      </div>
    )
  }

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

          <DistrictMapCard
            className="lg:col-span-2"
            cases={data.forMap}
            caption={data.captions.districts}
            selectedId={filters.district}
            onSelect={selectDistrict}
          />

          <ChartCard
            title="Cases by sub-sector"
            caption={data.captions.subSectors}
            columns={[
              { header: 'Sub-sector', cell: (r) => r.name },
              { header: 'Cases', cell: (r) => n(r.value), numeric: true },
            ]}
            rows={data.subSectors}
          >
            <RankedBarList data={data.subSectors} noun="sub-sectors" />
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

          <ChartCard className="lg:col-span-2" title="Cases by district and sector" caption={data.captions.heatMap}>
            <DistrictSectorHeatmap data={data.heatMap} />
          </ChartCard>
        </div>
      )}
    </div>
  )
}
