'use client'

import { useId, useMemo, useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ALL,
  NATURE_OPTIONS,
  STATUS_OPTIONS,
  buildOptions,
  emptyFilters,
  hasActiveFilters,
  type CaseRow,
  type FilterOption,
  type Filters,
} from '@/lib/filters'

type Props = {
  rows: CaseRow[]
  filters: Filters
  onChange: (next: Filters) => void
  /** Free-text search box. On for the case list, off for the dashboard. */
  showSearch?: boolean
}

// The six dropdowns. The search box is always on screen, so it is not part of the count.
const DROPDOWN_KEYS = ['yearFrom', 'yearTo', 'district', 'sector', 'nature', 'status'] as const

export function FilterBar({ rows, filters, onChange, showSearch = false }: Props) {
  const options = useMemo(() => buildOptions(rows), [rows])
  const years = options.years.map((y) => ({ value: y, label: y }))
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })

  // Phones only: the six dropdowns fold away behind one button, so the list or the
  // charts start near the top of the screen. Folding only hides them; nothing resets.
  const [open, setOpen] = useState(false)
  const fieldsId = useId()
  const setCount = DROPDOWN_KEYS.filter((k) => filters[k] !== emptyFilters[k]).length

  return (
    <div className="space-y-3">
      {showSearch && (
        <div className="space-y-1.5">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            type="search"
            placeholder="Establishment, complainant or accused"
            value={filters.q}
            onChange={(e) => set({ q: e.target.value })}
          />
        </div>
      )}

      <div className="flex gap-2 sm:hidden">
        <Button
          variant="outline"
          className="flex-1 justify-between"
          aria-expanded={open}
          aria-controls={fieldsId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>Filters{setCount > 0 ? ` (${setCount})` : ''}</span>
          <ChevronDownIcon className={cn('transition-transform', open && 'rotate-180')} />
        </Button>
        {hasActiveFilters(filters) && (
          <Button variant="ghost" onClick={() => onChange(emptyFilters)}>
            Clear
          </Button>
        )}
      </div>

      <div
        id={fieldsId}
        className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6', !open && 'max-sm:hidden')}
      >
        <Field
          id="year-from"
          label="Year from"
          allLabel="Any"
          value={filters.yearFrom}
          options={years}
          onValueChange={(v) => set({ yearFrom: v })}
        />
        <Field
          id="year-to"
          label="Year to"
          allLabel="Any"
          value={filters.yearTo}
          options={years}
          onValueChange={(v) => set({ yearTo: v })}
        />
        <Field
          id="district"
          label="District"
          allLabel="All districts"
          value={filters.district}
          options={options.districts}
          onValueChange={(v) => set({ district: v })}
        />
        <Field
          id="sector"
          label="Sector"
          allLabel="All sectors"
          value={filters.sector}
          options={options.sectors}
          onValueChange={(v) => set({ sector: v })}
        />
        <Field
          id="nature"
          label="Nature"
          allLabel="All"
          value={filters.nature}
          options={NATURE_OPTIONS}
          onValueChange={(v) => set({ nature: v })}
        />
        <Field
          id="status"
          label="Status"
          allLabel="All"
          value={filters.status}
          options={STATUS_OPTIONS}
          onValueChange={(v) => set({ status: v })}
        />
      </div>

      {hasActiveFilters(filters) && (
        <Button className="max-sm:hidden" variant="ghost" size="sm" onClick={() => onChange(emptyFilters)}>
          Clear filters
        </Button>
      )}
    </div>
  )
}

function Field({
  id,
  label,
  allLabel,
  value,
  options,
  onValueChange,
}: {
  id: string
  label: string
  allLabel: string
  value: string
  options: FilterOption[]
  onValueChange: (value: string) => void
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
