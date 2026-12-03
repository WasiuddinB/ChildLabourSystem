// What every screen shows for "no value". One mark, so a blank looks the same everywhere.
export const EMPTY_MARK = '—'

// The one place numbers get their thousands separators. The locale is fixed (never the browser's),
// so the server and the browser always print the same text. A formatter is built once and reused.
//
// Money has its own function on purpose: if amounts should ever read in lakh (7,75,000), change
// MONEY below to 'en-IN' and nothing else. Counts stay as they are.
const COUNT = new Intl.NumberFormat('en-US')
const MONEY = new Intl.NumberFormat('en-US')

/** A count of cases, children, districts: "1,234". Display only; the CSV export writes raw numbers. */
export const formatCount = (n: number) => COUNT.format(n)

/** An amount in BDT: "775,000". Display only; the CSV export writes raw numbers. */
export const formatBdt = (n: number) => MONEY.format(n)

// "ongoing" -> "Ongoing"; missing values show as a dash.
export function labelText(s: string | null | undefined) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : EMPTY_MARK
}

// "2023-05-03" -> "3 May 2023". Built from parts so the browser's timezone can't shift the day.
export function formatDate(iso: string | null | undefined) {
  if (!iso) return EMPTY_MARK
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// "01700-000000" -> "tel:01700000000", so a phone can offer a tap-to-call link. Only a field that
// holds one number gets a link; free text or two numbers in one field stay plain text, because a
// link that dials the wrong number is worse than no link.
export function phoneHref(s: string | null | undefined) {
  const t = s?.trim()
  if (!t || !/^\+?[\d\s\-().]+$/.test(t)) return null
  const digits = t.replace(/\D/g, '')
  if (digits.length < 7 || digits.length > 15) return null
  return `tel:${t.startsWith('+') ? '+' : ''}${digits}`
}

export function formatFine(c: { fine_amount: number | null; fine_unknown: boolean | null }) {
  if (c.fine_amount !== null) return formatBdt(c.fine_amount)
  return c.fine_unknown ? 'Unknown' : EMPTY_MARK
}
