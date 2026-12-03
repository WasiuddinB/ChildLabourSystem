import Link from 'next/link'
import { FileQuestionIcon, TriangleAlertIcon, type LucideIcon } from 'lucide-react'
import {
  CaseDetailSkeleton,
  CaseFormSkeleton,
  CasesSkeleton,
  DashboardSkeleton,
} from '@/components/loading-skeletons'
import { ReloadButton } from '@/components/reload-button'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// What is loading, for a screen reader, and the grey layout drawn meanwhile.
const LOADING = {
  dashboard: { label: 'the dashboard', Skeleton: DashboardSkeleton },
  cases: { label: 'cases', Skeleton: CasesSkeleton },
  case: { label: 'the case', Skeleton: CaseDetailSkeleton },
  form: { label: 'the form', Skeleton: CaseFormSkeleton },
}

export function Loading({ what }: { what: keyof typeof LOADING }) {
  const { label, Skeleton } = LOADING[what]
  return (
    <div role="status">
      <span className="sr-only">Loading {label}…</span>
      <Skeleton />
    </div>
  )
}

// A short line of red text, for a failure inside something else (the delete dialog).
export function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  )
}

// A screen whose data could not be loaded: what went wrong, and a button to try again.
export function LoadError({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="panel flex flex-col items-start gap-3 p-4 text-sm sm:flex-row sm:items-center">
      <TriangleAlertIcon className="size-5 shrink-0 text-destructive" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-destructive wrap-break-word">{children}</p>
      <ReloadButton />
    </div>
  )
}

// Nothing to show: an icon, one sentence, and the obvious next step when there is one.
export function EmptyState({
  icon: Icon,
  children,
  action,
}: {
  icon: LucideIcon
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="panel flex flex-col items-center gap-3 p-8 text-center text-sm text-muted-foreground">
      <span className="flex size-10 items-center justify-center rounded-full bg-muted">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p>{children}</p>
      {/* The box text is muted; the button inside it must not inherit that and look disabled. */}
      {action && <div className="text-foreground">{action}</div>}
    </div>
  )
}

// The link's classes go through cn(), as <Button> does, so the outline border is not
// overridden by the base border-transparent.
export function CaseNotFound() {
  return (
    <EmptyState
      icon={FileQuestionIcon}
      action={
        <Link href="/cases" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
          ← Back to cases
        </Link>
      }
    >
      This case was not found. It may have been deleted.
    </EmptyState>
  )
}
