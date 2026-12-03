'use client'

import { useId, useState } from 'react'
import { ShowAllToggle } from '@/components/charts/show-all-toggle'
import type { HeatMap } from '@/lib/aggregate'
import { bucketLabel, fillVar, inkVar, sequentialBuckets } from '@/lib/sequential'
import { cn } from '@/lib/utils'

const PHONE_ROWS = 8

// Chart 6: districts down the side, sectors across the top, the number of cases in
// each cell shaded one-hue light to dark. Blank means no cases. It is a real table,
// so it needs no separate table view: screen readers get the row and column headers.
export function DistrictSectorHeatmap({ data }: { data: HeatMap }) {
  const { stepOf, buckets } = sequentialBuckets(data.max)
  // On a phone only the busiest districts are listed until "Show all" is pressed.
  const [expanded, setExpanded] = useState(false)
  const tableId = useId()

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground" aria-label="Heat map legend">
        <li>Cases:</li>
        {buckets.map((b) => (
          <li key={b.step} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ backgroundColor: fillVar(b.step) }} />
            {bucketLabel(b)}
          </li>
        ))}
        <li>(blank = none)</li>
      </ul>

      <p className="text-xs text-muted-foreground lg:hidden">Scroll sideways to see every sector.</p>

      <div>
        {/* relative: the screen-reader-only "0" spans are absolutely positioned. Without a positioned
            parent they escape this scroll box and stretch the whole page sideways on a phone. */}
        <div className="relative overflow-x-auto rounded-md border">
          {/* Fixed layout: every sector column gets the same width, whatever its header says. */}
          {/* On phones the District column is narrower (6rem, not 9rem), so the table is 3rem narrower too: the sector columns stay the same width and more of them show. */}
          <table id={tableId} className="w-full min-w-[46rem] table-fixed border-collapse text-xs max-sm:min-w-[43rem]">
            <colgroup>
              <col className="w-36 max-sm:w-24" />
              {data.columns.map((sector) => (
                <col key={sector} />
              ))}
              <col className="w-16" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-medium text-muted-foreground max-sm:px-2">
                  District
                </th>
                {data.columns.map((sector) => (
                  <th key={sector} scope="col" className="px-1 py-2 text-center align-bottom font-medium text-muted-foreground">
                    {sector}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 text-right font-medium text-muted-foreground">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, i) => (
                <tr key={row.district} className={cn('border-t', !expanded && i >= PHONE_ROWS && 'max-sm:hidden')}>
                  <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-1 text-left font-normal max-sm:px-2">
                    {row.district}
                  </th>
                  {row.counts.map((count, i) => (
                    <td key={data.columns[i]} className="p-0 text-center">
                      {count > 0 ? (
                        // The margin is the 2px gap in the card color that separates neighbouring cells.
                        <div
                          className="m-0.5 flex h-7 items-center justify-center rounded font-semibold"
                          style={{ backgroundColor: fillVar(stepOf(count)), color: inkVar(stepOf(count)) }}
                        >
                          {count}
                        </div>
                      ) : (
                        <span className="sr-only">0</span>
                      )}
                    </td>
                  ))}
                  <td className="px-3 py-1 text-right font-semibold">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ShowAllToggle
          total={data.rows.length}
          limit={PHONE_ROWS}
          expanded={expanded}
          onToggle={() => setExpanded((e) => !e)}
          controls={tableId}
          noun="districts"
        />
      </div>
    </div>
  )
}
