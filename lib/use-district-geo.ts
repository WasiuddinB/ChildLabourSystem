'use client'

import { useEffect, useState } from 'react'
import type { FeatureCollection, Geometry } from 'geojson'

// Each shape carries the same geo_key as the districts table, which is how the
// map joins to the data. See scripts/build-districts-geojson.mjs.
export type DistrictGeo = FeatureCollection<Geometry, { geo_key: string }>

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; geo: DistrictGeo }

// The file never changes while the app is open, so it is fetched once and shared.
let cached: Promise<DistrictGeo> | null = null

function load(): Promise<DistrictGeo> {
  cached ??= fetch('/data/bd-districts.geo.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json() as Promise<DistrictGeo>
    })
    .catch((err) => {
      cached = null // let the next visit try again
      throw err
    })
  return cached
}

export function useDistrictGeo(): State {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    load()
      .then((geo) => !cancelled && setState({ status: 'ready', geo }))
      .catch((err: Error) => !cancelled && setState({ status: 'error', message: err.message }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
