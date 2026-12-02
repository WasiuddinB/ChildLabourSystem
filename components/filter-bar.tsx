'use client'

import { useMemo } from 'react'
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

export function FilterBar({ rows, filters, onChange, showSearch = false }: Props) {
  const options = useMemo(() => buildOptions(rows), [rows])
  const years = options.years.map((y) => ({ value: y, label: y }))
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })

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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
        <Button variant="ghost" size="sm" onClick={() => onChange(emptyFilters)}>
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
