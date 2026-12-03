'use client'

import { useId, useState } from 'react'
import { ShowAllToggle } from '@/components/charts/show-all-toggle'
import { NOT_RECORDED } from '@/lib/aggregate'
import { formatCount } from '@/lib/format'
import { cn } from '@/lib/utils'

type Row = { name: string; value: number; id?: string }

type Props = {
  data: Row[]
  /** What the rows are, for the phone "Show all" button (for example "districts"). */
  noun: string
  /** Makes rows with an id clickable (used by the district list to drive the district filter). */
  onSelect?: (id: string) => void
  selectedId?: string
}

// On a phone a long list shows only its top rows until "Show all" is pressed.
const PHONE_ROWS = 8

// Ranked horizontal bars, largest first, as a plain list. Each row is a name, a bar
// and its value at the tip. Names are shown in full and wrap instead of being cut
// off; on a narrow screen the bar drops under its name.
//
// "Not recorded" is its own bar in the neutral gray. Every other bar is the same
// blue: the categories have no order and bar length already shows the value.
export function RankedBarList({ data, noun, onSelect, selectedId }: Props) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const [expanded, setExpanded] = useState(false)
  const listId = useId()

  return (
    <div>
      <ul id={listId} className="space-y-0.5">
        {data.map((d, i) => {
          // Cut on phones only (max-sm). The picked district stays on screen even when it is
          // ranked below the cut, so it can always be un-picked from the list.
          const picked = selectedId !== undefined && d.id !== undefined && selectedId === d.id
          const cut = !expanded && i >= PHONE_ROWS && !picked ? 'max-sm:hidden' : undefined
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
                <span className="text-xs font-semibold tabular-nums">{formatCount(d.value)}</span>
              </div>
            </>
          )
          const layout = 'grid w-full items-center gap-x-3 gap-y-1 rounded-md px-1 py-1 sm:grid-cols-[10.5rem_1fr]'

          if (!onSelect || !d.id) {
            return (
              <li key={d.name} className={cn(layout, 'hover:bg-muted/60', cut)}>
                {row}
              </li>
            )
          }
          const selected = selectedId === d.id
          return (
            <li key={d.name} className={cut}>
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

      <ShowAllToggle
        total={data.length}
        limit={PHONE_ROWS}
        expanded={expanded}
        onToggle={() => setExpanded((e) => !e)}
        controls={listId}
        noun={noun}
      />
    </div>
  )
}
