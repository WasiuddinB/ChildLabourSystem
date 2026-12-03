'use client'

import { useMemo } from 'react'
import { ChartCard } from '@/components/charts/chart-card'
import { RankedBarList } from '@/components/charts/ranked-bar-list'
import { BangladeshMap } from '@/components/map/bangladesh-map'
import { Skeleton } from '@/components/ui/skeleton'
import { casesByDistrict } from '@/lib/aggregate'
import type { CaseRow } from '@/lib/filters'
import { formatCount } from '@/lib/format'
import { useDistrictGeo } from '@/lib/use-district-geo'
import { useDistricts } from '@/lib/use-districts'

type Props = {
  /** Cases after every filter except the district one, so the map keeps its context once a district is picked. */
  cases: CaseRow[]
  caption: string
  selectedId: string
  onSelect: (districtId: string) => void
  className?: string
}

const placeholder =
  'flex aspect-[42/52] items-center justify-center rounded-md bg-muted/40 p-4 text-center text-sm text-muted-foreground'

// Chart 2: where the cases are. The map shows the pattern, but only 18 of 64
// districts have any cases, so the ranked list beside it carries the numbers.
// Clicking either one filters the whole dashboard to that district.
export function DistrictMapCard({ cases, caption, selectedId, onSelect, className }: Props) {
  const geo = useDistrictGeo()
  const districts = useDistricts()

  const rows = useMemo(() => casesByDistrict(cases), [cases])
  const counts = useMemo(() => new Map(rows.map((r) => [r.geoKey, r])), [rows])

  const selectedName =
    districts.status === 'ready' ? districts.districts.find((d) => String(d.id) === selectedId)?.name : undefined

  const mapError = geo.status === 'error' ? geo.message : districts.status === 'error' ? districts.message : null

  // A district whose spelling has no shape on the map would otherwise just stay blank.
  const unplaced =
    geo.status === 'ready'
      ? rows
          .filter((r) => !geo.geo.features.some((f) => f.properties.geo_key === r.geoKey))
          .reduce((sum, r) => sum + r.value, 0)
      : 0

  return (
    <ChartCard
      className={className}
      title="Cases by district"
      caption={caption}
      columns={[
        { header: 'District', cell: (r) => r.name },
        { header: 'Cases', cell: (r) => formatCount(r.value), numeric: true },
      ]}
      rows={rows}
    >
      {selectedName && (
        <p className="text-sm">
          Showing <strong>{selectedName}</strong> only. Select it again to show all districts.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-[minmax(0,20rem)_1fr] md:items-start">
        {geo.status === 'ready' && districts.status === 'ready' ? (
          <BangladeshMap
            geo={geo.geo}
            districts={districts.districts}
            counts={counts}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        ) : mapError !== null ? (
          <div className={placeholder}>The map could not be loaded ({mapError}). The list still works.</div>
        ) : (
          <div role="status">
            <span className="sr-only">Loading the map…</span>
            <Skeleton className="aspect-[42/52]" />
          </div>
        )}

        <RankedBarList
          noun="districts"
          data={rows.map((r) => ({ name: r.name, value: r.value, id: String(r.districtId) }))}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      </div>

      {unplaced > 0 && (
        <p role="alert" className="text-sm text-destructive">
          {unplaced} {unplaced === 1 ? 'case is' : 'cases are'} in a district that is missing from the map. The list above
          still counts {unplaced === 1 ? 'it' : 'them'}.
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        Boundaries: Bangladesh Bureau of Statistics and OCHA, via{' '}
        <a
          href="https://www.geoboundaries.org/"
          target="_blank"
          rel="noreferrer"
          // On touch the padding and an equal negative margin give a 44px target without moving the text
          // (16px line + 2 x 14px padding).
          className="underline underline-offset-2 pointer-coarse:-my-3.5 pointer-coarse:inline-block pointer-coarse:py-3.5"
        >
          geoBoundaries
        </a>{' '}
        (CC BY 3.0 IGO).
      </p>
    </ChartCard>
  )
}
