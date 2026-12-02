import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Cases' }

export default function CasesPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold">Cases</h1>
      <p className="text-sm text-muted-foreground">
        The case list, search and CSV export arrive in the next phase.
      </p>
    </div>
  )
}
