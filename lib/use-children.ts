'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ChildRow } from '@/lib/aggregate'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; rows: ChildRow[] }

// Loads every child once, with only the two columns the dashboard needs.
// Supabase returns at most 1000 rows per request; revisit if the data grows past that.
export function useChildren(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    createClient()
      .from('v_children')
      .select('case_id, age_group')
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
