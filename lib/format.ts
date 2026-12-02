// "ongoing" -> "Ongoing"; missing values show as a dash.
export function labelText(s: string | null | undefined) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'
}

// "2023-05-03" -> "3 May 2023". Built from parts so the browser's timezone can't shift the day.
export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatFine(c: { fine_amount: number | null; fine_unknown: boolean | null }) {
  if (c.fine_amount !== null) return c.fine_amount.toLocaleString('en-US')
  return c.fine_unknown ? 'Unknown' : '—'
}
