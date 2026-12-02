import type { QueryData } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

// One case with everything the detail page and the edit form need: the raw table
// row (including stage_raw and hazard_note, which v_cases leaves out), the names
// of its district / court / sector / sub-sector, and its children.
function caseQuery(id: string) {
  return createClient()
    .from('cases')
    .select('*, districts(name), courts(name), sectors(name), sub_sectors(name), children(*)')
    .eq('id', id)
    .maybeSingle()
}

export type CaseFull = NonNullable<QueryData<ReturnType<typeof caseQuery>>>

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function fetchCase(
  id: string
): Promise<{ data: CaseFull | null; error: string | null }> {
  // A mistyped URL would otherwise surface Postgres's "invalid input syntax for uuid".
  if (!UUID.test(id)) return { data: null, error: null }
  const { data, error } = await caseQuery(id)
  return { data: data ?? null, error: error?.message ?? null }
}
