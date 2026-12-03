import Link from 'next/link'

export function Loading({ what }: { what: string }) {
  return <p className="text-sm text-muted-foreground">Loading {what}…</p>
}

export function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  )
}

export function CaseNotFound() {
  return (
    <div className="space-y-2 text-sm">
      <p>This case was not found. It may have been deleted.</p>
      <Link
        href="/cases"
        className="text-muted-foreground underline-offset-4 hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
      >
        ← Back to cases
      </Link>
    </div>
  )
}
