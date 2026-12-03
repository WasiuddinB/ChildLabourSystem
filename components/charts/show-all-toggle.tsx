'use client'

import { Button } from '@/components/ui/button'

// Phones only: under a long list that is cut to its top rows, one button to see the rest (and to
// fold it up again). From 640px up every row is always shown, so the button is not drawn.
export function ShowAllToggle({
  total,
  limit,
  expanded,
  onToggle,
  controls,
  noun,
}: {
  total: number
  limit: number
  expanded: boolean
  onToggle: () => void
  /** id of the list or table that this button expands. */
  controls: string
  /** What the rows are, for example "districts". */
  noun: string
}) {
  if (total <= limit) return null
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="mt-2 w-full sm:hidden"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      {expanded ? `Show top ${limit}` : `Show all ${total} ${noun}`}
    </Button>
  )
}
