import { Suspense } from 'react'
import type { Metadata } from 'next'
import { EditCaseForm } from '@/components/case-form'
import { PageHeader } from '@/components/page-header'
import { Loading } from '@/components/status-message'

export const metadata: Metadata = { title: 'Edit case' }

export default function EditCasePage({ params }: PageProps<'/cases/[id]/edit'>) {
  return (
    <div className="space-y-4">
      <PageHeader title="Edit case" />
      <Suspense fallback={<Loading what="form" />}>
        <Edit params={params} />
      </Suspense>
    </div>
  )
}

async function Edit({ params }: { params: PageProps<'/cases/[id]/edit'>['params'] }) {
  const { id } = await params
  return <EditCaseForm id={id} />
}
