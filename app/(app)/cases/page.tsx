import type { Metadata } from 'next'
import Link from 'next/link'
import { CasesTable } from '@/components/cases-table'
import { PageHeader } from '@/components/page-header'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Cases' }

export default function CasesPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Cases"
        action={
          <Link href="/cases/new" className={buttonVariants({ size: 'sm' })}>
            Add case
          </Link>
        }
      />
      <CasesTable />
    </div>
  )
}
