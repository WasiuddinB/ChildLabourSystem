'use client'

import { useState } from 'react'
import Link from 'next/link'
import { NatureBadge, StatusBadge } from '@/components/case-badges'
import { Button } from '@/components/ui/button'
import type { CaseRow } from '@/lib/filters'
import { formatCount, formatFine } from '@/lib/format'

const PAGE_SIZE = 20

// Phones only (the table takes over from 768px): one tappable card per case. The whole card
// is the link (a stretched link on the title), so there is one big target and one link for a
// screen reader. Only 20 cards are drawn at a time; the count above the list and the CSV
// export still use every matching case.
export function CaseCardList({ rows }: { rows: CaseRow[] }) {
  const [shown, setShown] = useState(PAGE_SIZE)
  // A new filter result starts again from the first page. Comparing during render is the
  // pattern React recommends over an effect, which would flash the old length first.
  const [seenRows, setSeenRows] = useState(rows)
  if (seenRows !== rows) {
    setSeenRows(rows)
    setShown(PAGE_SIZE)
  }

  const visible = rows.slice(0, shown)
  const remaining = rows.length - visible.length

  return (
    <div className="md:hidden">
      <ul className="space-y-3">
        {visible.map((r) => {
          const children = r.child_count ?? 0
          const title = r.establishment || `Case ${r.sl_no ?? ''}`
          return (
            <li
              key={r.id ?? `sl-${r.sl_no}`}
              className="panel relative space-y-2 p-4 transition-colors has-[a:active]:bg-muted"
            >
              <p className="text-sm font-medium wrap-break-word">
                {r.id ? (
                  <Link href={`/cases/${r.id}`} className="after:absolute after:inset-0 after:rounded-xl">
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {[r.sl_no !== null && `SL ${r.sl_no}`, r.case_year, r.district].filter(Boolean).join(' · ')}
              </p>
              {r.sub_sector && <p className="text-xs text-muted-foreground">{r.sub_sector}</p>}
              <div className="flex flex-wrap gap-2">
                <NatureBadge nature={r.nature} />
                <StatusBadge status={r.status} />
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCount(children)} {children === 1 ? 'child' : 'children'}
                {' · '}
                Fine: {r.fine_amount !== null ? `BDT ${formatFine(r)}` : formatFine(r)}
              </p>
            </li>
          )
        })}
      </ul>

      {remaining > 0 && (
        <div className="mt-4 space-y-2 text-center">
          <p className="text-xs text-muted-foreground">
            {formatCount(visible.length)} of {formatCount(rows.length)} cases shown
          </p>
          <Button variant="outline" className="w-full" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, remaining)} more
          </Button>
        </div>
      )}
    </div>
  )
}
