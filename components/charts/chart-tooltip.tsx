import type { TooltipContentProps } from 'recharts'
import { formatCount } from '@/lib/format'

type Item = { name?: unknown; dataKey?: unknown; value?: unknown; color?: string; payload?: unknown }

type Props = TooltipContentProps & {
  /** Names the value on single-series charts ("Cases", "Children"). */
  valueName?: string
  /** Overrides the series color, for charts where each bar has its own. */
  colorFor?: (item: Item) => string | undefined
  /** Stacked charts: list the segments top-down, as they appear, with a total. */
  stacked?: boolean
}

// One tooltip for every chart: the heading names the category or year, then one
// row per series with the number leading and the name secondary. Tooltips only
// repeat what the Table tab shows, they never gate a value.
export function ChartTooltip({ active, payload, label, valueName, colorFor, stacked }: Props) {
  if (!active || !payload?.length) return null

  let rows = payload.map((item) => ({
    name: valueName ?? String(item.name ?? item.dataKey ?? ''),
    value: Number(item.value),
    color: colorFor ? colorFor(item) : item.color,
  }))
  const total = rows.reduce((sum, r) => sum + r.value, 0)
  if (stacked) rows = [...rows].reverse()

  return (
    <div className="min-w-36 rounded-lg bg-popover px-3 py-2 text-popover-foreground shadow-md ring-1 ring-foreground/10">
      {label !== undefined && <p className="mb-1 text-xs text-muted-foreground">{label}</p>}
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2 text-sm">
            {/* A short stroke keys the series (a filled box would be heavier than the label it serves). */}
            <span className="h-0.5 w-3 shrink-0 rounded" style={{ backgroundColor: r.color }} />
            <span className="font-semibold">{formatCount(r.value)}</span>
            <span className="text-muted-foreground">{r.name}</span>
          </li>
        ))}
      </ul>
      {stacked && rows.length > 1 && (
        <p className="mt-1.5 flex gap-2 border-t pt-1.5 text-sm">
          <span className="ml-5 font-semibold">{formatCount(total)}</span>
          <span className="text-muted-foreground">Total</span>
        </p>
      )}
    </div>
  )
}
