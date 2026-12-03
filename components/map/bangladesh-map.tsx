'use client'

import { useMemo, useRef, useState } from 'react'
import { geoMercator, geoPath } from 'd3-geo'
import type { DistrictCount } from '@/lib/aggregate'
import { formatCount } from '@/lib/format'
import { bucketLabel, fillVar, sequentialBuckets } from '@/lib/sequential'
import type { DistrictGeo } from '@/lib/use-district-geo'
import type { DistrictInfo } from '@/lib/use-districts'

// The drawing is 420 x 520 units and scales to its container (viewBox), so it needs
// no measuring and no tile provider: it is just an SVG built from the boundary file.
const W = 420
const H = 520

type Props = {
  geo: DistrictGeo
  districts: DistrictInfo[]
  /** Case counts keyed by geo_key. Districts missing from the map have no cases. */
  counts: Map<string, DistrictCount>
  /** The district currently filtered on (a district id as text), or 'all'. */
  selectedId: string
  onSelect: (districtId: string) => void
}

type Hover = { key: string; x: number; y: number; width: number }

export function BangladeshMap({ geo, districts, counts, selectedId, onSelect }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<Hover | null>(null)

  const shapes = useMemo(() => {
    const path = geoPath(geoMercator().fitSize([W, H], geo))
    return geo.features.map((f) => ({ key: f.properties.geo_key, d: path(f) ?? '' }))
  }, [geo])

  const names = useMemo(() => new Map(districts.map((d) => [d.geo_key, d.name])), [districts])
  const max = Math.max(0, ...[...counts.values()].map((c) => c.value))
  const { stepOf, buckets } = useMemo(() => sequentialBuckets(max), [max])

  const isSelected = (key: string) => {
    const info = counts.get(key)
    return Boolean(info) && String(info!.districtId) === selectedId
  }
  // Draw the selected district last so its outline is not covered by its neighbours.
  const ordered = [...shapes].sort((a, b) => Number(isSelected(a.key)) - Number(isSelected(b.key)))

  const show = (key: string, clientX: number, clientY: number) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (rect) setHover({ key, x: clientX - rect.left, y: clientY - rect.top, width: rect.width })
  }

  const hoverInfo = hover ? counts.get(hover.key) : undefined
  const hoverValue = hoverInfo?.value ?? 0

  return (
    <div ref={wrapRef} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Map of Bangladesh, districts shaded by number of cases. The list beside the map gives the same numbers."
        className="h-auto w-full"
      >
        {ordered.map(({ key, d }) => {
          const info = counts.get(key)
          const value = info?.value ?? 0
          const selected = isSelected(key)
          const name = names.get(key) ?? key
          const interactive = value > 0
          const toggle = () => info && onSelect(String(info.districtId))

          return (
            <path
              key={key}
              d={d}
              fill={value > 0 ? fillVar(stepOf(value)) : 'var(--viz-none)'}
              // Districts are separated by a thin line in the card color, not by a border on the shape.
              stroke={selected ? 'var(--foreground)' : 'var(--card)'}
              strokeWidth={selected ? 2 : 0.75}
              strokeLinejoin="round"
              onPointerMove={(e) => show(key, e.clientX, e.clientY)}
              onPointerLeave={() => setHover(null)}
              {...(interactive
                ? {
                    role: 'button',
                    tabIndex: 0,
                    'aria-pressed': selected,
                    'aria-label': `${name}: ${value} ${value === 1 ? 'case' : 'cases'}`,
                    className: 'cursor-pointer outline-none hover:opacity-80 focus-visible:[stroke-width:2.5px] focus-visible:[stroke:var(--foreground)]',
                    onClick: toggle,
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        toggle()
                      }
                    },
                    onFocus: (e: React.FocusEvent<SVGPathElement>) => {
                      const r = e.currentTarget.getBoundingClientRect()
                      show(key, r.left + r.width / 2, r.top + r.height / 2)
                    },
                    onBlur: () => setHover(null),
                  }
                : { 'aria-hidden': true })}
            />
          )
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 w-max max-w-[12rem] rounded-lg bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10"
          style={{ left: Math.max(0, Math.min(hover.x + 12, hover.width - 150)), top: hover.y + 12 }}
        >
          <p className="text-xs text-muted-foreground">{names.get(hover.key) ?? hover.key}</p>
          <p>
            {hoverValue > 0 ? (
              <>
                <span className="font-semibold">{formatCount(hoverValue)}</span>{' '}
                <span className="text-muted-foreground">{hoverValue === 1 ? 'case' : 'cases'}</span>
              </>
            ) : (
              <span className="text-muted-foreground">No cases</span>
            )}
          </p>
        </div>
      )}

      {/* Scale legend: only the steps in use, plus the neutral "no cases" fill. */}
      <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground" aria-label="Map legend">
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: 'var(--viz-none)' }} />
          No cases
        </li>
        {buckets.map((b) => (
          <li key={b.step} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ backgroundColor: fillVar(b.step) }} />
            {bucketLabel(b)}
          </li>
        ))}
      </ul>
    </div>
  )
}
