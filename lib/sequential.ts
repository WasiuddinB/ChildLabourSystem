import { scaleQuantize } from 'd3-scale'

// Turns counts into one of five sequential color steps. Used by the district map
// and the heat map, so a color means the same thing in both. Zero is not a step:
// "no cases" gets its own neutral fill (--viz-none).

export const SEQ_STEPS = 5

export type Bucket = { step: number; from: number; to: number }

export function sequentialBuckets(max: number) {
  // Counts run from 1 up to max. A max below 2 would give a zero-width scale.
  const scale = scaleQuantize<number>()
    .domain([1, Math.max(max, 2)])
    .range([0, 1, 2, 3, 4])

  const stepOf = (count: number) => scale(count)

  // The legend: each step with the range of counts it covers, only for steps in use.
  const buckets: Bucket[] = []
  for (let count = 1; count <= max; count++) {
    const step = stepOf(count)
    const last = buckets[buckets.length - 1]
    if (last && last.step === step) last.to = count
    else buckets.push({ step, from: count, to: count })
  }
  return { stepOf, buckets }
}

export const fillVar = (step: number) => `var(--viz-seq-${step + 1})`
export const inkVar = (step: number) => `var(--viz-seq-ink-${step + 1})`
export const bucketLabel = (b: Bucket) => (b.from === b.to ? `${b.from}` : `${b.from}–${b.to}`)
