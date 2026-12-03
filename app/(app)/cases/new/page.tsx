import type { Metadata } from 'next'
import { NewCaseForm } from '@/components/case-form'
import { PageHeader } from '@/components/page-header'

export const metadata: Metadata = { title: 'Add case' }

export default function NewCasePage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Add case" />
      <p className="text-sm text-muted-foreground">
        Only district, court and year are required. Leave anything you do not know as Unknown or blank.
      </p>
      <NewCaseForm />
    </div>
  )
}
