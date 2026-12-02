import { Suspense } from 'react'
import type { Metadata } from 'next'
import { EditCaseForm } from '@/components/case-form'

export const metadata: Metadata = { title: 'Edit case' }

export default function EditCasePage({ params }: PageProps<'/cases/[id]/edit'>) {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Edit case</h1>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <Edit params={params} />
      </Suspense>
    </div>
  )
}

async function Edit({ params }: { params: PageProps<'/cases/[id]/edit'>['params'] }) {
  const { id } = await params
  return <EditCaseForm id={id} />
}
