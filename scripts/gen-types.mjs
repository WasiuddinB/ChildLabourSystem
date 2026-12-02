// Regenerates lib/types.ts from the live Supabase schema. Run: npm run types
//
// One-time setup:  npx supabase login        (opens a browser; stores a token on your machine)
// Needs:           NEXT_PUBLIC_SUPABASE_URL in .env.local (the project ref is read from it)
//
// This writes the file from Node instead of using `> lib/types.ts`, because
// Windows PowerShell's redirect can save the file in the wrong encoding.
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
let ref
try {
  ref = new URL(url).hostname.split('.')[0]
} catch {
  console.error('NEXT_PUBLIC_SUPABASE_URL is missing or invalid in .env.local')
  process.exit(1)
}

const result = spawnSync(
  'npx',
  ['supabase', 'gen', 'types', 'typescript', '--project-id', ref, '--schema', 'public'],
  { encoding: 'utf8', shell: true }
)

if (result.status !== 0 || !result.stdout.trim()) {
  console.error(result.stderr || 'supabase CLI returned no output')
  console.error('\nIf this says "Access token not provided", run: npx supabase login')
  process.exit(result.status || 1)
}

writeFileSync('lib/types.ts', result.stdout)
console.log(`Wrote lib/types.ts (project ${ref})`)
