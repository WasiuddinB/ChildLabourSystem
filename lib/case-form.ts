import type { Database } from '@/lib/types'
import type { CaseFull } from '@/lib/case-query'
import { NONE } from '@/lib/filters'

type CaseInsert = Database['public']['Tables']['cases']['Insert']
type ChildInsert = Database['public']['Tables']['children']['Insert']

const NATURES = ['general', 'hazardous', 'unknown'] as const
const STATUSES = ['ongoing', 'disposed', 'unknown'] as const
const GENDERS = ['male', 'female', 'other', 'unknown'] as const

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'unknown', label: 'Unknown' },
]

// Everything in the form is held as a string, exactly as typed. Conversion to
// numbers / nulls happens once, in valuesToCase / valuesToChild.
export type CaseValues = {
  districtId: string
  courtId: string
  year: string
  caseNumber: string
  complainant: string
  accused: string
  establishment: string
  sectorId: string // NONE = unknown
  subSectorId: string // NONE = unknown
  dateOfNotice: string
  nature: string
  status: string
  disposalDate: string
  fineAmount: string
  fineUnknown: boolean
  outcomeNote: string
  rehabNote: string
}

export type ChildValues = {
  key: string // React key; also how validation errors are matched to a row
  id: string | null // database id, null until the child has been saved
  name: string
  age: string
  gender: string
  address: string
  guardianName: string
  guardianRelation: string
  guardianOccupation: string
  guardianPhone: string
}

export const blankCase: CaseValues = {
  districtId: '',
  courtId: '',
  year: '',
  caseNumber: '',
  complainant: '',
  accused: '',
  establishment: '',
  sectorId: NONE,
  subSectorId: NONE,
  dateOfNotice: '',
  nature: 'unknown',
  status: 'unknown',
  disposalDate: '',
  fineAmount: '',
  fineUnknown: false,
  outcomeNote: '',
  rehabNote: '',
}

export function blankChild(): ChildValues {
  return {
    key: crypto.randomUUID(),
    id: null,
    name: '',
    age: '',
    gender: 'unknown',
    address: '',
    guardianName: '',
    guardianRelation: '',
    guardianOccupation: '',
    guardianPhone: '',
  }
}

/** A row the user added but never filled in. These are not saved. */
export function isBlankChild(c: ChildValues) {
  return (
    c.gender === 'unknown' &&
    [c.name, c.age, c.address, c.guardianName, c.guardianRelation, c.guardianOccupation, c.guardianPhone].every(
      (s) => s.trim() === ''
    )
  )
}

// ---------- database -> form ----------

export function caseToValues(c: CaseFull): CaseValues {
  return {
    districtId: String(c.district_id),
    courtId: String(c.court_id),
    year: c.case_year === null ? '' : String(c.case_year),
    caseNumber: c.case_number ?? '',
    complainant: c.complainant ?? '',
    accused: c.accused ?? '',
    establishment: c.establishment ?? '',
    sectorId: c.sector_id === null ? NONE : String(c.sector_id),
    subSectorId: c.sub_sector_id === null ? NONE : String(c.sub_sector_id),
    dateOfNotice: c.date_of_notice ?? '',
    nature: c.nature,
    status: c.status,
    disposalDate: c.disposal_date ?? '',
    fineAmount: c.fine_amount === null ? '' : String(c.fine_amount),
    fineUnknown: c.fine_unknown,
    outcomeNote: c.outcome_note ?? '',
    rehabNote: c.rehab_note ?? '',
  }
}

export function childToValues(ch: CaseFull['children'][number]): ChildValues {
  return {
    key: ch.id,
    id: ch.id,
    name: ch.name ?? '',
    age: ch.age === null ? '' : String(ch.age),
    gender: ch.gender,
    address: ch.address ?? '',
    guardianName: ch.guardian_name ?? '',
    guardianRelation: ch.guardian_relation ?? '',
    guardianOccupation: ch.guardian_occupation ?? '',
    guardianPhone: ch.guardian_phone ?? '',
  }
}

// Children all share one created_at when they were imported in a single insert,
// so fall back to name, then id, to keep the order stable between page loads.
export function sortChildren<T extends { created_at: string; name: string | null; id: string }>(
  rows: T[]
): T[] {
  return [...rows].sort(
    (a, b) =>
      a.created_at.localeCompare(b.created_at) ||
      (a.name ?? '').localeCompare(b.name ?? '') ||
      a.id.localeCompare(b.id)
  )
}

// ---------- form -> database ----------

const text = (s: string) => (s.trim() === '' ? null : s.trim())
const idOrNull = (s: string) => (s === NONE || s === '' ? null : Number(s))

function pick<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

// Only the fields the form edits. Anything else on the row (sl_no, stage_raw,
// hazard_note) is left out on purpose so saving never overwrites it.
export function valuesToCase(v: CaseValues): CaseInsert {
  return {
    district_id: Number(v.districtId),
    court_id: Number(v.courtId),
    case_year: Number(v.year),
    case_number: text(v.caseNumber),
    complainant: text(v.complainant),
    accused: text(v.accused),
    establishment: text(v.establishment),
    sector_id: idOrNull(v.sectorId),
    sub_sector_id: idOrNull(v.subSectorId),
    date_of_notice: v.dateOfNotice || null,
    nature: pick(v.nature, NATURES, 'unknown'),
    status: pick(v.status, STATUSES, 'unknown'),
    disposal_date: v.disposalDate || null,
    fine_amount: v.fineUnknown || v.fineAmount.trim() === '' ? null : Number(v.fineAmount),
    fine_unknown: v.fineUnknown,
    outcome_note: text(v.outcomeNote),
    rehab_note: text(v.rehabNote),
  }
}

// raw_child / raw_family (the original spreadsheet text) are never included, so
// upserting an existing child cannot overwrite them.
export function valuesToChild(c: ChildValues, caseId: string): ChildInsert {
  return {
    ...(c.id ? { id: c.id } : {}),
    case_id: caseId,
    name: text(c.name),
    age: c.age.trim() === '' ? null : Number(c.age),
    gender: pick(c.gender, GENDERS, 'unknown'),
    address: text(c.address),
    guardian_name: text(c.guardianName),
    guardian_relation: text(c.guardianRelation)?.toLowerCase() ?? null,
    guardian_occupation: text(c.guardianOccupation),
    guardian_phone: text(c.guardianPhone),
  }
}

// ---------- validation ----------

export type FormErrors = {
  districtId?: string
  courtId?: string
  year?: string
  fineAmount?: string
  children: Record<string, { age?: string }>
}

// Only district, court and year are required. The existing data has gaps
// everywhere, and a form that refuses to save sends people back to Excel.
export function validate(
  v: CaseValues,
  children: ChildValues[],
  now: Date = new Date()
): { errors: FormErrors; ok: boolean } {
  const errors: FormErrors = { children: {} }

  if (!v.districtId) errors.districtId = 'Choose a district.'
  if (!v.courtId) errors.courtId = 'Choose a court.'

  const maxYear = now.getFullYear() + 1
  const year = Number(v.year)
  if (v.year.trim() === '') errors.year = 'Enter the case year.'
  else if (!/^\d{4}$/.test(v.year.trim()) || year < 1990 || year > maxYear) {
    errors.year = `Enter a 4-digit year between 1990 and ${maxYear}.`
  }

  if (!v.fineUnknown && v.fineAmount.trim() !== '') {
    const fine = Number(v.fineAmount)
    if (!Number.isFinite(fine) || fine < 0 || fine >= 1e10) {
      errors.fineAmount = 'Enter a fine of 0 or more.'
    }
  }

  for (const c of children) {
    if (isBlankChild(c)) continue
    if (c.age.trim() !== '') {
      const age = Number(c.age)
      if (!Number.isInteger(age) || age < 0 || age > 120) {
        errors.children[c.key] = { age: 'Age must be a whole number from 0 to 120.' }
      }
    }
  }

  const ok =
    !errors.districtId &&
    !errors.courtId &&
    !errors.year &&
    !errors.fineAmount &&
    Object.keys(errors.children).length === 0
  return { errors, ok }
}
