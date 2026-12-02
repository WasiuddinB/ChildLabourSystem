// Builds public/data/bd-districts.geo.json, the district boundaries the dashboard map draws.
//
// Source:  geoBoundaries gbOpen BGD ADM2 (64 districts), simplified edition.
//          https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/
//          Underlying data: Bangladesh Bureau of Statistics (BBS) and OCHA ROAP, via the
//          Humanitarian Data Exchange. License: CC BY 3.0 IGO (credit is shown under the map).
//
// Usage:   node scripts/build-districts-geojson.mjs <source.geojson> [precision-in-degrees]
//          Defaults to a precision of 0.01 degrees (about 1.1 km), below one pixel at the size
//          the map is drawn. Re-run this only if the boundaries are ever replaced.
//
// What it does, in order:
//   1. Names each feature by `geo_key`, the same spelling as districts.geo_key in the
//      database, so the map joins on it exactly. (The source calls Brahmanbaria
//      "Brahamanbaria"; every other name already matches.)
//   2. Rounds coordinates to the grid and drops repeated points. Rounding is deterministic,
//      so two districts sharing a border keep identical points along it: no gaps or slivers.
//   3. Re-winds rings the way d3-geo expects (outer rings clockwise, holes counter-clockwise).
//      Without this, d3 treats each district as "the whole world except this district".
import { readFileSync, writeFileSync } from 'node:fs'

const [source, precisionArg = '0.01'] = process.argv.slice(2)
if (!source) {
  console.error('usage: node scripts/build-districts-geojson.mjs <source.geojson> [precision]')
  process.exit(1)
}

const ALIASES = { Brahamanbaria: 'Brahmanbaria' }
const step = Number(precisionArg)
const snap = (n) => Number((Math.round(n / step) * step).toFixed(6))

const signedArea = (ring) => {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  return sum / 2 // > 0 means counter-clockwise (y up)
}

function cleanRing(ring, isOuter) {
  const pts = []
  for (const [x, y] of ring) {
    const p = [snap(x), snap(y)]
    const last = pts[pts.length - 1]
    if (!last || last[0] !== p[0] || last[1] !== p[1]) pts.push(p)
  }
  // Close the ring again if rounding changed its end.
  if (pts.length && (pts[0][0] !== pts.at(-1)[0] || pts[0][1] !== pts.at(-1)[1])) pts.push([...pts[0]])
  if (pts.length < 4) return null // collapsed to a line or point: drop it
  const ccw = signedArea(pts) > 0
  return isOuter === ccw ? pts.reverse() : pts // outer: clockwise, holes: counter-clockwise
}

const input = JSON.parse(readFileSync(source, 'utf8'))
const seen = new Set()

const features = input.features.map((f) => {
  const raw = f.properties.shapeName
  const geoKey = ALIASES[raw] ?? raw
  if (seen.has(geoKey)) throw new Error(`Duplicate district name: ${geoKey}`)
  seen.add(geoKey)

  const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  const cleaned = polygons
    .map((poly) => {
      const rings = poly.map((ring, i) => cleanRing(ring, i === 0))
      return rings[0] ? rings.filter(Boolean) : null // keep a polygon only if its outer ring survived
    })
    .filter(Boolean)
  if (cleaned.length === 0) throw new Error(`${geoKey} lost all its geometry at precision ${step}`)

  return {
    type: 'Feature',
    properties: { geo_key: geoKey },
    geometry: cleaned.length === 1 ? { type: 'Polygon', coordinates: cleaned[0] } : { type: 'MultiPolygon', coordinates: cleaned },
  }
})

const out = JSON.stringify({ type: 'FeatureCollection', features })
writeFileSync('public/data/bd-districts.geo.json', out)

const points = features.reduce((n, f) => n + JSON.stringify(f.geometry.coordinates).split('],[').length, 0)
console.log(`${features.length} districts, ~${points} points, ${(out.length / 1024).toFixed(0)} KB at precision ${step}`)
