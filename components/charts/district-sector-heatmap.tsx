import type { HeatMap } from '@/lib/aggregate'
import { bucketLabel, fillVar, inkVar, sequentialBuckets } from '@/lib/sequential'

// Chart 6: districts down the side, sectors across the top, the number of cases in
// each cell shaded one-hue light to dark. Blank means no cases. It is a real table,
// so it needs no separate table view: screen readers get the row and column headers.
export function DistrictSectorHeatmap({ data }: { data: HeatMap }) {
  const { stepOf, buckets } = sequentialBuckets(data.max)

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

      {/* relative: the screen-reader-only "0" spans are absolutely positioned. Without a positioned
          parent they escape this scroll box and stretch the whole page sideways on a phone. */}
      <div className="relative overflow-x-auto rounded-md border">
        {/* Fixed layout: every sector column gets the same width, whatever its header says. */}
        <table className="w-full min-w-[46rem] table-fixed border-collapse text-xs">
          <colgroup>
            <col className="w-36" />
            {data.columns.map((sector) => (
              <col key={sector} />
            ))}
            <col className="w-16" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card px-3 py-2 text-left font-medium text-muted-foreground">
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
            {data.rows.map((row) => (
              <tr key={row.district} className="border-t">
                <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-1 text-left font-normal">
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
    </div>
  )
}
