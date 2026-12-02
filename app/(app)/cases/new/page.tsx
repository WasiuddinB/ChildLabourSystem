import type { Metadata } from 'next'
import { NewCaseForm } from '@/components/case-form'

export const metadata: Metadata = { title: 'Add case' }

export default function NewCasePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Add case</h1>
      <p className="text-sm text-muted-foreground">
        Only district, court and year are required. Leave anything you do not know as Unknown or blank.
      </p>
      <NewCaseForm />
    </div>
  )
}
