'use client'

import { Bar, BarChart, CartesianGrid, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from '@/components/charts/chart-tooltip'
import { STATUS_SERIES, type StatusKey, type StatusPoint } from '@/lib/aggregate'

const tick = { fill: 'var(--viz-text)', fontSize: 12 }

// Categorical colors in fixed slot order. "Unknown status" is the neutral gray at
// the base of each stack, which also keeps it away from the aqua segment (the two
// are too close to tell apart side by side).
export const STATUS_COLORS: Record<StatusKey, string> = {
  unknown: 'var(--viz-unknown)',
  ongoing: 'var(--viz-1)',
  disposedFine: 'var(--viz-2)',
  disposedNoFine: 'var(--viz-3)',
}

// Chart 5: status and fine outcome per year, as stacked columns.
export function StatusByYearChart({ data }: { data: StatusPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
        <XAxis dataKey="year" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--viz-axis)' }} />
        <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={(props) => <ChartTooltip {...props} stacked />} />
        {STATUS_SERIES.map(({ key, label }) => (
          <Bar
            key={key}
            dataKey={key}
            name={label}
            stackId="status"
            fill={STATUS_COLORS[key]}
            barSize={24}
            isAnimationActive={false}
            // A 2px gap in the card color separates the segments (no border drawn on the marks).
            // Empty segments draw nothing, so they cannot leave a stray gap line.
            shape={({ x, y, width, height, fill }) =>
              height > 0 ? (
                <Rectangle x={x} y={y} width={width} height={height} fill={fill} stroke="var(--card)" strokeWidth={2} />
              ) : (
                <g />
              )
            }
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
