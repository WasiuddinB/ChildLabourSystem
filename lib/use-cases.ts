'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { CaseRow } from '@/lib/filters'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; rows: CaseRow[] }

// Loads every case from v_cases once. 83 rows is nothing, so all searching and
// filtering happens in the browser afterwards (see lib/filters.ts).
// Supabase returns at most 1000 rows per request; revisit if the data grows past that.
export function useCases(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    createClient()
      .from('v_cases')
      .select('*')
      .order('sl_no', { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        setState(
          error
            ? { status: 'error', message: error.message }
            : { status: 'ready', rows: data ?? [] }
        )
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
