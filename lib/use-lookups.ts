'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// The small reference tables the form's dropdowns are built from.
export type Lookups = {
  districts: { id: number; name: string }[]
  courts: { id: number; name: string }[]
  sectors: { id: number; name: string }[]
  subSectors: { id: number; name: string; sector_id: number | null }[]
}

export type LookupsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Lookups }

export function useLookups(): LookupsState {
  const [state, setState] = useState<LookupsState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()
    Promise.all([
      supabase.from('districts').select('id, name').order('name'),
      supabase.from('courts').select('id, name').order('name'),
      supabase.from('sectors').select('id, name').order('name'),
      supabase.from('sub_sectors').select('id, name, sector_id').order('name'),
    ]).then(([districts, courts, sectors, subSectors]) => {
      if (cancelled) return
      const error = districts.error ?? courts.error ?? sectors.error ?? subSectors.error
      if (error) {
        setState({ status: 'error', message: error.message })
        return
      }
      setState({
        status: 'ready',
        data: {
          districts: districts.data ?? [],
          courts: courts.data ?? [],
          sectors: sectors.data ?? [],
          subSectors: subSectors.data ?? [],
        },
      })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
