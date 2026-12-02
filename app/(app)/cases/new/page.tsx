import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Add case' }

export default function NewCasePage() {
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Add case</h1>
      <p className="text-sm text-muted-foreground">
        The add / edit form arrives in a later phase.
      </p>
    </div>
  )
}
