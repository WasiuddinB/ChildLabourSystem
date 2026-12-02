'use client'

import { useEffect, useState } from 'react'
import { fetchCase, type CaseFull } from '@/lib/case-query'

export type CaseState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'notfound' }
  | { status: 'ready'; data: CaseFull }

// Loads one case. Next keeps recently visited pages mounted-but-hidden and re-runs
// effects when they are shown again, so this refetches on every visit.
// Call invalidate() after saving: it drops the old data so a hidden page can never
// show pre-save values while the refetch is in flight.
export function useCase(id: string) {
  const [state, setState] = useState<CaseState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetchCase(id).then(({ data, error }) => {
      if (cancelled) return
      if (error) setState({ status: 'error', message: error })
      else if (!data) setState({ status: 'notfound' })
      else setState({ status: 'ready', data })
    })
    return () => {
      cancelled = true
    }
  }, [id])

  return { state, invalidate: () => setState({ status: 'loading' }) }
}
