import { pct, type Summary } from '@/lib/aggregate'
import { EMPTY_MARK, formatBdt, formatCount as n } from '@/lib/format'

// A row of headline numbers. The small note under a figure says what it covers,
// so a number is never read as more than it is (for example, children are only
// recorded for some of the cases).
export function SummaryCards({ summary: s }: { summary: Summary }) {
  const tiles = [
    {
      label: 'Total cases',
      value: n(s.totalCases),
      note: s.unknownStatus > 0 ? `${n(s.unknownStatus)} with unknown status` : undefined,
    },
    { label: 'Ongoing', value: n(s.ongoing) },
    { label: 'Disposed', value: n(s.disposed) },
    {
      label: 'Fine rate',
      value: s.fineRate === null ? EMPTY_MARK : pct(s.disposedWithFine, s.disposed),
      note:
        s.disposed === 0
          ? 'No disposed cases'
          : `${n(s.disposedWithFine)} of ${n(s.disposed)} disposed ${s.disposed === 1 ? 'case' : 'cases'}`,
    },
    {
      label: 'Children',
      value: n(s.totalChildren),
      note: `Recorded for ${n(s.casesWithChildren)} of ${n(s.totalCases)} cases`,
    },
    {
      label: 'Total fines (BDT)',
      value: formatBdt(s.totalFines),
      note: `Across ${n(s.casesWithFine)} ${s.casesWithFine === 1 ? 'case' : 'cases'}`,
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {tiles.map((t) => (
        <div key={t.label} className="border rounded-2xl panel min-w-0 p-4">
          <dt className="text-xs text-muted-foreground">{t.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{t.value}</dd>
          {t.note && <p className="mt-1 text-xs text-muted-foreground">{t.note}</p>}
        </div>
      ))}
    </dl>
  )
}
