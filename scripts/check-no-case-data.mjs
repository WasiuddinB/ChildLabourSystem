// Run before every commit:  npm run check:privacy
//
// This repository is public. The real case data (children's names, addresses,
// phone numbers, the people and businesses named in cases) must never reach it,
// not even as an example in a note or a test. This script takes every such value
// from the private data file db/0002_data.sql and searches every file that is
// tracked or about to be added. It exits with an error if it finds one.
//
// It only works on a machine that has db/0002_data.sql. Elsewhere it says so and
// exits cleanly. It is a safety net, not a guarantee: it cannot recognise a value
// it has never seen, so keep real names out of docs and examples anyway.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const DATA = 'db/0002_data.sql'
if (!existsSync(DATA)) {
  console.log(`${DATA} is not on this machine, so there is nothing to check against.`)
  process.exit(0)
}

const sql = readFileSync(DATA, 'utf8')
const unquote = (s) => s.replace(/''/g, "'")
const lit = "(null|'(?:[^']|'')*')"

// Values that are not personal data even though they sit in the data file.
const districtNames = new Set(
  [...sql.matchAll(/^  \(\d+, '((?:[^']|'')*)', '[^']*', '(?:[^']|'')*'\)[,;]$/gm)].map((m) => unquote(m[1]).toLowerCase())
)
const IGNORE = new Set(['(wrong information given)'])

const tokens = new Set()
function add(raw) {
  if (!raw || raw === 'null') return
  const full = unquote(raw.replace(/^'|'$/g, '')).replace(/\s+/g, ' ').trim()
  const variants = [
    full,
    full.replace(/\s*\(.*$/, ''), // drop a trailing role: "A Name (Role)" -> "A Name"
    full.replace(/^(?:Md\.?|Mst\.?|Mr\.?|Mrs\.?)\s+/i, '').replace(/\s*\(.*$/, ''), // titles off too
    full.split(',')[0], // the part before the first comma: "Workshop Name, Village, District" -> "Workshop Name"
  ]
  for (const v of variants) {
    const t = v.trim().toLowerCase()
    if (t.length >= 8 && !districtNames.has(t) && !IGNORE.has(t)) tokens.add(t)
  }
}

// cases: complainant, accused, establishment
const caseRe = new RegExp(String.raw`^  \(\d+, \d+, \d+, (?:\d+|null), ${lit}, ${lit}, ${lit}, `, 'gm')
for (const m of sql.matchAll(caseRe)) [m[1], m[2], m[3]].forEach(add)
// children: name, address, guardian name
const childRe = new RegExp(String.raw`sl_no=\d+\), ${lit}, (?:null|\d+), '[a-z]+', ${lit}, ${lit}, `, 'g')
for (const m of sql.matchAll(childRe)) [m[1], m[2], m[3]].forEach(add)
// phone numbers, with and without the dash
for (const m of sql.matchAll(/01\d{3}-?\d{6}/g)) {
  tokens.add(m[0])
  tokens.add(m[0].replace('-', ''))
}

// Everything tracked, plus new files that are not ignored: what the next commit could contain.
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && existsSync(f) && !/\.(ico|png|jpe?g|gif|webp)$/i.test(f) && f !== 'package-lock.json')

const hits = []
for (const file of files) {
  const text = readFileSync(file, 'utf8').toLowerCase()
  for (const token of tokens) if (text.includes(token)) hits.push(`${file}: "${token}"`)
}

if (hits.length) {
  console.error('Real case data found in files that would be committed:\n')
  console.error(hits.map((h) => `  ${h}`).join('\n'))
  console.error('\nRemove it (use a generic example like "SL 1" instead) and run this again.')
  process.exit(1)
}
console.log(`Clean: checked ${files.length} files against ${tokens.size} values from the data file.`)
