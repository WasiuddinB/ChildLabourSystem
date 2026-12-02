import { Suspense } from 'react'
import type { Metadata } from 'next'
import { CaseDetail } from '@/components/case-detail'

export const metadata: Metadata = { title: 'Case' }

// `params` is request-time data, so with Cache Components it is read inside a
// Suspense boundary. The case itself is fetched in the browser.
export default function CaseDetailPage({ params }: PageProps<'/cases/[id]'>) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
      <Detail params={params} />
    </Suspense>
  )
}

async function Detail({ params }: { params: PageProps<'/cases/[id]'>['params'] }) {
  const { id } = await params
  return <CaseDetail id={id} />
}
