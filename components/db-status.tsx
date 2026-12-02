'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type State =
  | { kind: 'loading' }
  | { kind: 'ok'; cases: number; children: number }
  | { kind: 'error'; message: string }

// Temporary Phase 1 check: proves login + RLS + schema + data all work end to
// end. Replaced by the real summary cards in the dashboard phase.
export function DbStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('v_cases').select('*', { count: 'exact', head: true }),
      supabase.from('v_children').select('*', { count: 'exact', head: true }),
    ]).then(([cases, children]) => {
      const err = cases.error ?? children.error
      setState(
        err
          ? { kind: 'error', message: err.message }
          : { kind: 'ok', cases: cases.count ?? 0, children: children.count ?? 0 }
      )
    })
  }, [])

  if (state.kind === 'loading') {
    return <p className="text-sm text-muted-foreground">Checking database…</p>
  }
  if (state.kind === 'error') {
    return (
      <p role="alert" className="text-sm text-destructive">
        Database error: {state.message}
      </p>
    )
  }
  return (
    <p className="text-sm">
      Connected. <strong>{state.cases}</strong> cases and{' '}
      <strong>{state.children}</strong> children in the database.
    </p>
  )
}
