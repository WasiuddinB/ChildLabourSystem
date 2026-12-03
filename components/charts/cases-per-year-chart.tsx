'use client'

import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from '@/components/charts/chart-tooltip'
import type { YearPoint } from '@/lib/aggregate'

const tick = { fill: 'var(--viz-text)', fontSize: 12 }

// Chart 1: one series, so one color and no legend (the card title names it).
export function CasesPerYearChart({ data }: { data: YearPoint[] }) {
  const last = data.length - 1
  // The last point is labelled above it, but when the line drops into that point it would run
  // straight through the number. Then the number goes below the point instead (unless the point
  // is already close to the bottom axis, where there is no room).
  const peak = Math.max(1, ...data.map((d) => d.cases))
  const labelBelow = last > 0 && data[last - 1].cases > data[last].cases && data[last].cases >= peak * 0.2

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 24, right: 24, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
        <XAxis dataKey="year" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--viz-axis)' }} />
        <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ stroke: 'var(--viz-axis)', strokeWidth: 1 }}
          content={(props) => <ChartTooltip {...props} valueName="Cases" />}
        />
        <Line
          dataKey="cases"
          type="linear"
          stroke="var(--viz-1)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          // 8px markers with a 2px ring in the card color, so they stay clear where they meet the line.
          dot={{ r: 4, fill: 'var(--viz-1)', stroke: 'var(--card)', strokeWidth: 2 }}
          activeDot={{ r: 6, fill: 'var(--viz-1)', stroke: 'var(--card)', strokeWidth: 2 }}
          isAnimationActive={false}
        >
          {/* Only the final point is labelled; the axis and tooltip carry the rest. */}
          <LabelList
            dataKey="cases"
            content={({ x, y, value, index }) =>
              index === last ? (
                <text
                  x={Number(x)}
                  y={Number(y) + (labelBelow ? 22 : -12)}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill="var(--foreground)"
                >
                  {value}
                </text>
              ) : (
                <g />
              )
            }
          />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  )
}
