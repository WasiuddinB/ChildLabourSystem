'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type DistrictInfo = { id: number; name: string; geo_key: string }

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; districts: DistrictInfo[] }

// All 64 districts, so the map can name districts that have no cases (the case
// data only mentions the 18 that do).
export function useDistricts(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    createClient()
      .from('districts')
      .select('id, name, geo_key')
      .order('name')
      .then(({ data, error }) => {
        if (cancelled) return
        setState(error ? { status: 'error', message: error.message } : { status: 'ready', districts: data ?? [] })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
