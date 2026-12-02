import type { Metadata } from 'next'
import Link from 'next/link'
import { CasesTable } from '@/components/cases-table'
import { buttonVariants } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Cases' }

export default function CasesPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Cases</h1>
        <Link href="/cases/new" className={buttonVariants({ size: 'sm' })}>
          Add case
        </Link>
      </div>
      <CasesTable />
    </div>
  )
}
