'use client'

import { Bar, BarChart, LabelList, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from '@/components/charts/chart-tooltip'
import type { AgeBar } from '@/lib/aggregate'

const tick = { fill: 'var(--viz-text)', fontSize: 12 }

// Age bands have a natural order, so they take a one-hue ramp (the order shows in
// the color too). "Unknown" is off the ramp, in the neutral gray.
const COLORS: Record<AgeBar['key'], string> = {
  under_12: 'var(--viz-age-1)',
  '12_14': 'var(--viz-age-2)',
  '15_17': 'var(--viz-age-3)',
  '18_plus': 'var(--viz-age-4)',
  unknown: 'var(--viz-unknown)',
}

// Chart 4: always five columns in a fixed order, so an empty band reads as "none".
export function AgeGroupChart({ data }: { data: AgeBar[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 24, right: 8, bottom: 0, left: 8 }}>
        {/* Every column is labelled on its cap, so there is no value axis or grid. */}
        <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--viz-axis)' }} />
        <YAxis hide allowDecimals={false} />
        <Tooltip
          cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
          content={(props) => (
            <ChartTooltip
              {...props}
              valueName="Children"
              colorFor={(item) => COLORS[(item.payload as AgeBar | undefined)?.key ?? 'unknown']}
            />
          )}
        />
        <Bar
          dataKey="value"
          barSize={24}
          isAnimationActive={false}
          shape={({ x, y, width, height, payload }) => (
            <Rectangle
              x={x}
              y={y}
              width={width}
              height={height}
              fill={COLORS[(payload as AgeBar | undefined)?.key ?? 'unknown']}
              radius={[4, 4, 0, 0]}
            />
          )}
        >
          <LabelList dataKey="value" position="top" fill="var(--foreground)" fontSize={12} fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
