import { NOT_RECORDED } from '@/lib/aggregate'
import { cn } from '@/lib/utils'

type Row = { name: string; value: number; id?: string }

type Props = {
  data: Row[]
  /** Makes rows with an id clickable (used by the district list to drive the district filter). */
  onSelect?: (id: string) => void
  selectedId?: string
}

// Ranked horizontal bars, largest first, as a plain list. Each row is a name, a bar
// and its value at the tip. Names are shown in full and wrap instead of being cut
// off; on a narrow screen the bar drops under its name.
//
// "Not recorded" is its own bar in the neutral gray. Every other bar is the same
// blue: the categories have no order and bar length already shows the value.
export function RankedBarList({ data, onSelect, selectedId }: Props) {
  const max = Math.max(1, ...data.map((d) => d.value))

  return (
    <ul className="space-y-0.5">
      {data.map((d) => {
        const row = (
          <>
            <span className="text-xs text-muted-foreground sm:text-right">{d.name}</span>
            {/* The left edge is the shared baseline; the 2.5rem reserved on the right holds the value. */}
            <div className="flex items-center gap-2 border-l border-(--viz-axis)">
              <div
                className="h-4 min-w-1 rounded-r-[4px]"
                style={{
                  width: `calc((100% - 2.5rem) * ${d.value / max})`,
                  backgroundColor: d.name === NOT_RECORDED ? 'var(--viz-unknown)' : 'var(--viz-1)',
                }}
              />
              <span className="text-xs font-semibold">{d.value.toLocaleString('en-US')}</span>
            </div>
          </>
        )
        const layout = 'grid w-full items-center gap-x-3 gap-y-1 rounded-md px-1 py-1 sm:grid-cols-[10.5rem_1fr]'

        if (!onSelect || !d.id) {
          return (
            <li key={d.name} className={cn(layout, 'hover:bg-muted/60')}>
              {row}
            </li>
          )
        }
        const selected = selectedId === d.id
        return (
          <li key={d.name}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(d.id!)}
              className={cn(layout, 'cursor-pointer text-left', selected ? 'bg-muted' : 'hover:bg-muted/60')}
            >
              {row}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
