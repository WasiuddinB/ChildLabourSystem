export type CsvColumn<T> = {
  header: string
  value: (row: T) => string | number | boolean | null | undefined
}

// Excel runs a cell as a formula if it starts with one of these. Prefixing a
// quote makes it plain text. Only applied to text, never to real numbers.
const FORMULA_START = /^[=+\-@\t\r]/

function cell(v: string | number | boolean | null | undefined): string {
  if (v === null || v === undefined) return ''
  let s = String(v)
  if (typeof v === 'string' && FORMULA_START.test(s)) s = `'${s}`
  // Quote when the text has a comma, quote or line break (several establishment
  // names in the data span two lines).
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const lines = [
    columns.map((c) => cell(c.header)).join(','),
    ...rows.map((row) => columns.map((c) => cell(c.value(row))).join(',')),
  ]
  return lines.join('\r\n')
}

// Starts a browser download. The leading BOM makes Excel read the file as UTF-8,
// so Bangla or accented text is not garbled.
export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
