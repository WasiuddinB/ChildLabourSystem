import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Case' }

// Placeholder until the detail + edit phase. `params` is request-time data, so
// with Cache Components it is read inside a Suspense boundary.
export default function CaseDetailPage({ params }: PageProps<'/cases/[id]'>) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <CaseDetail params={params} />
    </Suspense>
  )
}

async function CaseDetail({ params }: { params: PageProps<'/cases/[id]'>['params'] }) {
  const { id } = await params
  return (
    <div className="space-y-2">
      <Link href="/cases" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to cases
      </Link>
      <h1 className="text-xl font-semibold">Case detail</h1>
      <p className="text-sm text-muted-foreground">
        The detail page and edit form arrive in the next phase. Case id: <code>{id}</code>
      </p>
    </div>
  )
}
