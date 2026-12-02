import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types'
import {
  isBlankChild,
  valuesToCase,
  valuesToChild,
  type CaseValues,
  type ChildValues,
} from '@/lib/case-form'

// Thrown when a save fails. If the case row itself had already been created,
// caseId says so, and the form saves to that row on retry instead of creating a
// duplicate.
export class SaveError extends Error {
  caseId: string | null
  constructor(message: string, caseId: string | null) {
    super(message)
    this.name = 'SaveError'
    this.caseId = caseId
  }
}

type SaveArgs = {
  /** null = create a new case. */
  caseId: string | null
  /** Ids of the children the case had when the form was loaded. */
  knownChildIds: string[]
  values: CaseValues
  children: ChildValues[]
}

// The browser cannot run a multi-statement transaction, so this is ordered so
// that pressing Save again after any failure is always safe:
//   1. save the case
//   2. delete removed children      (deleting twice is harmless)
//   3. update existing children     (idempotent)
//   4. insert new children, last    (one statement: all rows or none, so a retry
//                                    can never create duplicates)
export async function saveCase(
  supabase: SupabaseClient<Database>,
  { caseId, knownChildIds, values, children }: SaveArgs
): Promise<string> {
  const payload = valuesToCase(values)
  let id = caseId

  if (id) {
    const { data, error } = await supabase.from('cases').update(payload).eq('id', id).select('id')
    if (error) throw new SaveError(`Could not save the case: ${error.message}`, id)
    // RLS can turn a blocked write into "0 rows, no error". Treat that as a failure.
    if (!data?.length) {
      throw new SaveError('Could not save the case. It may have been deleted by someone else.', id)
    }
  } else {
    const { data, error } = await supabase.from('cases').insert(payload).select('id').single()
    if (error) throw new SaveError(`Could not save the case: ${error.message}`, null)
    id = data.id
  }

  const rows = children.filter((c) => !isBlankChild(c))
  const keptIds = new Set(rows.flatMap((c) => (c.id ? [c.id] : [])))
  const removedIds = knownChildIds.filter((childId) => !keptIds.has(childId))
  const existing = rows.filter((c) => c.id)
  const added = rows.filter((c) => !c.id)

  const childFailure = (what: string, message: string) =>
    new SaveError(`The case was saved, but ${what} failed: ${message} Press Save to try again.`, id)

  if (removedIds.length) {
    const { error } = await supabase.from('children').delete().in('id', removedIds).eq('case_id', id)
    if (error) throw childFailure('removing children', error.message)
  }

  if (existing.length) {
    const { error } = await supabase.from('children').upsert(existing.map((c) => valuesToChild(c, id)))
    if (error) throw childFailure('updating children', error.message)
  }

  if (added.length) {
    // Distinct, increasing timestamps keep the children in the order they were entered.
    const base = Date.now()
    const { error } = await supabase.from('children').insert(
      added.map((c, i) => ({ ...valuesToChild(c, id), created_at: new Date(base + i).toISOString() }))
    )
    if (error) throw childFailure('adding children', error.message)
  }

  return id
}
